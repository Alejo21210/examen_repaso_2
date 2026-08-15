from rest_framework import viewsets
from rest_framework.permissions import AllowAny
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from .models import Gates, Flights
from .serializers import GatesSerializer, FlightsSerializer
from .permissions import IsAdminOrReadOnly

class GatesViewSet(viewsets.ModelViewSet):
    queryset = Gates.objects.all().order_by("id")
    serializer_class = GatesSerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    search_fields = ["code"]
    ordering_fields = ["id", "code"]

class FlightsViewSet(viewsets.ModelViewSet):
    queryset = Flights.objects.select_related("gate_id").all().order_by("-id")
    serializer_class = FlightsSerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ["gate_id"]
    search_fields = ["flight_number", "gate_id__code"]
    ordering_fields = ["id","flight_number", "destination", "status", "departure_time", "created_at"]


    def get_permissions(self):
        # Público: SOLO listar Vuelos
        if self.action == "list":
            return [AllowAny()]
        return super().get_permissions()