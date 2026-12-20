"""Load the demo data: campus bus timetable, sample buildings and the starter courses.

    python manage.py seed_demo

Safe to run again: existing rows are updated, nothing is duplicated."""

import json
from datetime import time
from pathlib import Path

from django.core.management.base import BaseCommand
from django.db import transaction

from campus.models import Building, BusRoute, BusStop, Departure
from learning.models import Course, Lesson

DATA = Path(__file__).resolve().parents[2]
DAY_KEYS = {"Monday-Friday": Departure.WEEKDAY, "Saturday": Departure.SATURDAY, "Sunday": Departure.SUNDAY}

# Sample places (edit them in the admin to match your campus).
BUILDINGS = [
    ("Grand Library", "library", "Main library with silent study floors, group rooms and printing.", "08:00–23:00"),
    ("Faculty of Engineering", "faculty", "Computer, electrical, civil and mechanical engineering departments.", "08:00–18:00"),
    ("Faculty of Medicine", "faculty", "Lecture halls and anatomy and simulation labs.", "08:00–18:00"),
    ("Faculty of Law", "faculty", "Law lecture halls and moot court. A bus stop is right outside.", "08:00–18:00"),
    ("University Hospital", "health", "Emergency department and outpatient clinics; students get priority appointments.", "24/7"),
    ("Student Health Centre", "health", "Free first aid and nurse consultations for registered students.", "09:00–17:00"),
    ("Central Cafeteria", "dining", "Daily set menu, vegetarian options and coffee bar.", "07:30–21:00"),
    ("Sports Centre", "sport", "Gym, indoor pool, basketball and tennis courts.", "07:00–22:00"),
    ("Student Affairs Office", "admin", "Registration, student cards, transcripts and residence-permit letters.", "08:30–17:00"),
    ("International Office", "admin", "Support for international students: visas, insurance, orientation.", "08:30–17:00"),
    ("Student Dormitories", "housing", "On-campus housing blocks with study rooms and laundry.", "24/7"),
]


class Command(BaseCommand):
    help = "Load demo buses, buildings and courses."

    @transaction.atomic
    def handle(self, *args, **options):
        routes = json.loads((DATA / "bus_routes.json").read_text(encoding="utf-8"))
        for item in routes:
            route, _ = BusRoute.objects.update_or_create(name=item["name"], defaults={"kind": item["kind"], "color": item["color"], "map_url": item["map_url"]})
            route.stops.all().delete()
            BusStop.objects.bulk_create(BusStop(route=route, order=i, name=name) for i, name in enumerate(item["stops"], start=1))
            route.departures.all().delete()
            Departure.objects.bulk_create(
                Departure(route=route, day_type=DAY_KEYS[day], time=time(*map(int, value.split(":"))))
                for day, values in item["schedule"].items() for value in values
            )
        for name, category, description, hours in BUILDINGS:
            Building.objects.update_or_create(name=name, defaults={"category": category, "description": description, "opening_hours": hours})

        courses = json.loads((Path(__file__).resolve().parents[3] / "learning" / "courses.json").read_text(encoding="utf-8"))
        for item in courses:
            course, _ = Course.objects.update_or_create(slug=item["slug"], defaults={k: item[k] for k in ("title", "category", "level", "summary")})
            for order, lesson in enumerate(item["lessons"], start=1):
                Lesson.objects.update_or_create(course=course, order=order, defaults=lesson)
        self.stdout.write(self.style.SUCCESS(f"Loaded {len(routes)} bus routes, {len(BUILDINGS)} buildings and {len(courses)} courses."))
