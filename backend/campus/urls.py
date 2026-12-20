from django.urls import path

from .views import BuildingList, BusRouteList, NextDepartures

urlpatterns = [
    path("buildings/", BuildingList.as_view()),
    path("bus-routes/", BusRouteList.as_view()),
    path("next-departures/", NextDepartures.as_view()),
]
