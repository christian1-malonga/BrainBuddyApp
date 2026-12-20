from django.contrib import admin

from .models import Building, BusRoute, BusStop, Departure


class StopInline(admin.TabularInline):
    model = BusStop
    extra = 0


class DepartureInline(admin.TabularInline):
    model = Departure
    extra = 0


@admin.register(BusRoute)
class BusRouteAdmin(admin.ModelAdmin):
    list_display = ("name", "kind", "color")
    inlines = [StopInline, DepartureInline]


@admin.register(Building)
class BuildingAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "opening_hours")
    list_filter = ("category",)
    search_fields = ("name", "description")
