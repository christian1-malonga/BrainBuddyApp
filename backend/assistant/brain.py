"""BrainBuddy's assistant.

1. It always gathers facts from the database first (next buses, matching buildings, courses).
2. With a Gemini key, the model writes the answer from those facts; otherwise a template answer is built.
So the assistant never invents a bus time or a building that is not in the data."""

from __future__ import annotations

import json
import logging
import re
import urllib.request

from django.conf import settings
from django.utils import timezone

from campus.services import find_route, next_departures, search_buildings
from learning.models import Course

logger = logging.getLogger(__name__)

BUS_WORDS = re.compile(r"\b(bus|buses|shuttle|ride|departure|leave|transport|go to)\b", re.I)
PLACE_WORDS = re.compile(r"\b(where|find|building|library|faculty|cafeteria|canteen|hospital|gym|office|located)\b", re.I)
COURSE_WORDS = re.compile(r"\b(course|courses|learn|study|lesson|class|machine learning|python|ai)\b", re.I)
GREETING = re.compile(r"^\s*(hi|hello|hey|good (morning|afternoon|evening)|selam|merhaba)\b", re.I)


def gather_facts(message: str, user) -> dict:
    facts: dict = {"time_now": timezone.localtime().strftime("%A %H:%M")}
    if BUS_WORDS.search(message):
        route = find_route(message)
        departures = next_departures(limit=5, route=route)
        facts["bus_route_asked"] = route.name if route else None
        facts["next_departures"] = [f"{d.time:%H:%M} — {d.route.name}" for d in departures]
    if PLACE_WORDS.search(message):
        facts["buildings"] = [
            {"name": b.name, "category": b.get_category_display(), "hours": b.opening_hours, "about": b.description}
            for b in search_buildings(message)
        ]
    if COURSE_WORDS.search(message):
        enrolled = set(user.enrollments.values_list("course_id", flat=True))
        facts["courses"] = [
            {"title": c.title, "level": c.get_level_display(), "enrolled": c.id in enrolled}
            for c in Course.objects.all()[:6]
        ]
    return facts


def template_answer(message: str, facts: dict, first_name: str) -> str:
    if GREETING.search(message) and len(facts) == 1:
        return f"Hi {first_name}! I can tell you the next campus buses, help you find a building, or suggest a course. What do you need?"
    parts = []
    if "next_departures" in facts:
        route = facts["bus_route_asked"]
        if facts["next_departures"]:
            title = f"Next buses on {route}" if route else "Next buses leaving campus"
            parts.append(title + ":\n" + "\n".join(f"• {line}" for line in facts["next_departures"]))
        else:
            parts.append("There are no more buses today" + (f" on {route}" if route else "") + ". Check the Transportation page for tomorrow's timetable.")
    if "buildings" in facts:
        if facts["buildings"]:
            parts.append("Here is what I found:\n" + "\n".join(
                f"• {b['name']} ({b['category']})" + (f" — {b['hours']}" if b["hours"] else "") for b in facts["buildings"]))
        else:
            parts.append("I couldn't find that place. Try the Campus map page and search by name.")
    if "courses" in facts:
        open_courses = [c for c in facts["courses"] if not c["enrolled"]]
        if open_courses:
            parts.append("You could start one of these courses:\n" + "\n".join(f"• {c['title']} ({c['level']})" for c in open_courses[:3]))
        else:
            parts.append("You're already enrolled in every course — keep going on the E-learning page!")
    if not parts:
        return ("I can help with campus buses (\"When is the next bus to Girne?\"), places (\"Where is the library?\") "
                "and courses (\"Which course should I start?\").")
    return "\n\n".join(parts)


def ask_gemini(message: str, facts: dict, first_name: str) -> str:
    prompt = (
        "You are BrainBuddy, a friendly campus assistant for university students in Northern Cyprus. "
        f"The student is {first_name}. Answer in the student's language, in at most 120 words. "
        "Use ONLY the facts below for bus times, places and courses; if a fact is missing, say so instead of guessing. "
        "For general study questions you may use your own knowledge.\n\n"
        f"FACTS:\n{json.dumps(facts, ensure_ascii=False)}\n\nQUESTION: {message}"
    )
    request = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{settings.GEMINI_MODEL}:generateContent",
        data=json.dumps({"contents": [{"parts": [{"text": prompt}]}], "generationConfig": {"temperature": 0.4}}).encode(),
        headers={"Content-Type": "application/json", "x-goog-api-key": settings.GEMINI_API_KEY},
    )
    with urllib.request.urlopen(request, timeout=20) as response:  # noqa: S310 - fixed https URL
        data = json.load(response)
    return data["candidates"][0]["content"]["parts"][0]["text"].strip()


def answer(message: str, user) -> dict:
    message = message.strip()[:1000]
    facts = gather_facts(message, user)
    first_name = user.first_name or "there"
    if settings.GEMINI_API_KEY:
        try:
            return {"reply": ask_gemini(message, facts, first_name), "source": "gemini"}
        except Exception:  # noqa: BLE001 - fall back to the template answer
            logger.exception("Gemini unavailable")
    return {"reply": template_answer(message, facts, first_name), "source": "campus-data"}
