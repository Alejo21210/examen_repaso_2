from rest_framework import serializers

class AirlinesSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=120)
    code = serializers.CharField(required=False, allow_blank=True)
    country = serializers.CharField(max_length=120, required=False, allow_blank=True)
    is_active = serializers.BooleanField(default=True)
    created_at = serializers.DateTimeField(required=False)    

class Event:
        CREATED = "created"
        BOARDING_STARTED = "boarding_started"
        DEPARTED = "departed"
        DELAYED = "delayed"
        CANCELLED = "cancelled"

        CHOICES = [
            (CREATED, "Created"),
            (BOARDING_STARTED, "Boarding_started"),
            (DEPARTED, "Departed"),
            (DELAYED, "Delayed"),
            (CANCELLED, "Cancelled"),
        ]

class Source:
        WEB = "web"
        MOBILE = "mobile"
        SYSTEM = "system"
    

        CHOICES = [
            (WEB, "Web"),
            (MOBILE, "Mobile"),
            (SYSTEM, "System"),
            
        ]

class FlightEventsSerializer(serializers.Serializer):
    flight_id = serializers.IntegerField()        # ID de Vehiculo (Postgres)
    event_type = serializers.ChoiceField(
        choices=Event.CHOICES,
        default=Event.CREATED
    )
    source = serializers.ChoiceField(
        choices=Source.CHOICES,
        default=Source.MOBILE
    )
    note = serializers.CharField(max_length=120, required=False, allow_blank=True)
    created_at = serializers.DateTimeField(required=False)
