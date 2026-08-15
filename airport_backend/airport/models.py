from django.db import models

class Gates(models.Model):
    code = models.CharField(max_length=120, unique=True)
    terminal = models.CharField(max_length=120, unique=True)
    is_available = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.code

class Status(models.TextChoices):
        SCHEDULED = "scheduled", "Scheduled"
        BOARDING = "boarding", "Boarding"
        DEPARTED = "departed", "Departed"
        DELAYED = "delayed", "Delayed"
        CAMNCELLED = "cancelled", "Cancelled"

class Flights(models.Model):
    gate_id = models.ForeignKey(Gates, on_delete=models.PROTECT, related_name="vehiculos")
    flight_number = models.CharField(max_length=20)
    destination = models.CharField(max_length=100)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.SCHEDULED
    )
    departure_time = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.gate_id.code} {self.flight_number} ({self.destination}) {self.status} {self.departure_time} {self.created_at}"