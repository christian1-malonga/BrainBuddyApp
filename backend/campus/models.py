from django.db import models


class Building(models.Model):
    CATEGORIES = [
        ("faculty", "Faculty"), ("library", "Library"), ("health", "Health"), ("dining", "Dining"),
        ("sport", "Sport"), ("admin", "Administration"), ("housing", "Housing"), ("other", "Other"),
    ]
    name = models.CharField(max_length=150, unique=True)
    category = models.CharField(max_length=20, choices=CATEGORIES, default="other")
    description = models.TextField(blank=True)
    opening_hours = models.CharField(max_length=120, blank=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class BusRoute(models.Model):
    name = models.CharField(max_length=100, unique=True)
    kind = models.CharField(max_length=40, blank=True)
    color = models.CharField(max_length=7, default="#2563eb")
    map_url = models.URLField(blank=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class BusStop(models.Model):
    route = models.ForeignKey(BusRoute, related_name="stops", on_delete=models.CASCADE)
    order = models.PositiveSmallIntegerField()
    name = models.CharField(max_length=150)

    class Meta:
        ordering = ["route", "order"]
        unique_together = [("route", "order")]

    def __str__(self):
        return self.name


class Departure(models.Model):
    """A departure from the first stop of a route."""

    WEEKDAY, SATURDAY, SUNDAY = "weekday", "saturday", "sunday"
    DAY_TYPES = [(WEEKDAY, "Monday–Friday"), (SATURDAY, "Saturday"), (SUNDAY, "Sunday")]
    route = models.ForeignKey(BusRoute, related_name="departures", on_delete=models.CASCADE)
    day_type = models.CharField(max_length=10, choices=DAY_TYPES)
    time = models.TimeField()

    class Meta:
        ordering = ["route", "day_type", "time"]
        unique_together = [("route", "day_type", "time")]

    @staticmethod
    def day_type_for(date):
        return {5: Departure.SATURDAY, 6: Departure.SUNDAY}.get(date.weekday(), Departure.WEEKDAY)
