from rest_framework import generics
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Building, BusRoute
from .serializers import BuildingSerializer, BusRouteSerializer, DepartureSerializer
from .services import next_departures


class BuildingList(generics.ListAPIView):
    serializer_class = BuildingSerializer

    def get_queryset(self):
        queryset = Building.objects.all()
        if search := self.request.query_params.get("q"):
            queryset = queryset.filter(name__icontains=search)
        if category := self.request.query_params.get("category"):
            queryset = queryset.filter(category=category)
        return queryset


class BusRouteList(generics.ListAPIView):
    serializer_class = BusRouteSerializer
    queryset = BusRoute.objects.prefetch_related("stops", "departures")
    pagination_class = None


class NextDepartures(APIView):
    def get(self, request):
        return Response(DepartureSerializer(next_departures(limit=8), many=True).data)
