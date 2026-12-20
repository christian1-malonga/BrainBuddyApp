from rest_framework import serializers

from .models import Building, BusRoute, Departure


class BuildingSerializer(serializers.ModelSerializer):
    category_label = serializers.CharField(source="get_category_display", read_only=True)

    class Meta:
        model = Building
        fields = ("id", "name", "category", "category_label", "description", "opening_hours", "latitude", "longitude")


class BusRouteSerializer(serializers.ModelSerializer):
    stops = serializers.SlugRelatedField(many=True, read_only=True, slug_field="name")
    schedule = serializers.SerializerMethodField()

    class Meta:
        model = BusRoute
        fields = ("id", "name", "kind", "color", "map_url", "stops", "schedule")

    def get_schedule(self, route):
        schedule = {day: [] for day, _ in Departure.DAY_TYPES}
        for departure in route.departures.all():
            schedule[departure.day_type].append(departure.time.strftime("%H:%M"))
        return schedule


class DepartureSerializer(serializers.ModelSerializer):
    route = serializers.CharField(source="route.name")
    color = serializers.CharField(source="route.color")
    time = serializers.TimeField(format="%H:%M")

    class Meta:
        model = Departure
        fields = ("route", "color", "time")
