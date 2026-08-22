from fastapi import APIRouter

from backend.api.schemas.incident_request import IncidentRequest
from backend.state.incident_state import IncidentState
from backend.services.incident.incident_service import incident_service

router = APIRouter(
    prefix="/incident",
    tags=["Incident"]
)


# ---------------------------------------
# Start Investigation
# ---------------------------------------

@router.post("/start")
def start_incident(request: IncidentRequest):

    incident = IncidentState()

    incident.description = request.description
    incident.application = request.application
    incident.location = request.location
    incident.ticket_reference = request.ticket_reference
    incident.source = request.source

    incident.phase = "Incident Intake"
    incident.status = "Detected"

    incident_service.create_incident(incident)

    return {
        "message": "Incident Created",
        "incident": incident
    }


# ---------------------------------------
# Get Current Incident
# ---------------------------------------

@router.get("/current")
def get_current_incident():

    incident = incident_service.get_current_incident()

    if incident is None:

        return {
            "message": "No Active Incident"
        }

    return incident