import re

from django.db.models import Q
from django.utils import timezone

from .models import Building, BusRoute, Departure


def next_departures(now=None, limit=6, route=None):
    """Upcoming departures today, soonest first."""
    now = timezone.localtime(now or timezone.now())
    queryset = Departure.objects.select_related("route").filter(day_type=Departure.day_type_for(now.date()), time__gte=now.time().replace(second=0, microsecond=0))
    if route is not None:
        queryset = queryset.filter(route=route)
    return list(queryset.order_by("time", "route__name")[:limit])


def find_route(text):
    text = text.lower()
    for route in BusRoute.objects.all():
        place = route.name.lower().replace("campus - ", "")
        if place in text or any(part.strip() and part.strip() in text for part in place.split("/")):
            return route
    return None


def search_buildings(text):
    stop = {"where", "what", "which", "find", "show", "building", "located", "there", "please", "near"}
    words = [w for w in re.findall(r"\w+", text.lower()) if len(w) > 3 and w not in stop]
    query = Q()
    for word in words:
        query |= Q(name__icontains=word) | Q(category__icontains=word) | Q(description__icontains=word)
    return list(Building.objects.filter(query)[:5]) if words else []
