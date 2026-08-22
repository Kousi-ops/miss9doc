from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel

from backend.services.investigation_service import (
    investigation_service
)
from backend.api.schemas.investigation_response import InvestigationResponseEnvelope
from backend.mappers.investigation_mapper import InvestigationMapper

print("******** Investigation Router Loaded ********")
router = APIRouter(
    prefix="/api/v1/investigations",
    tags=["Investigations"]
)


# ---------------------------------------------------
# Request
# ---------------------------------------------------

class InvestigationRequest(BaseModel):

    customer_issue: str

    location: str = ""

    application: str = ""

    priority: str = "Auto"


# ---------------------------------------------------
# Start Investigation
# ---------------------------------------------------

@router.post("", response_model=InvestigationResponseEnvelope)
def start_investigation(
    request: InvestigationRequest,
    background_tasks: BackgroundTasks
):

    state = investigation_service.create_investigation(

        customer_issue=request.customer_issue,

        location=request.location,

        application=request.application,

        priority=request.priority

    )

    background_tasks.add_task(investigation_service.run_orchestration, state.investigation_id)

    return InvestigationMapper.map_state_to_response(state)


# ---------------------------------------------------
# Get Investigation
# ---------------------------------------------------

@router.get("/{id}", response_model=InvestigationResponseEnvelope)
def get_investigation(
    id: str
):

    state = investigation_service.get_investigation(id)

    if state is None:
        raise HTTPException(status_code=404, detail="Investigation not found.")

    return InvestigationMapper.map_state_to_response(state)


# ---------------------------------------------------
# Resolution Phase Endpoints
# ---------------------------------------------------

class AssignTeamRequest(BaseModel):
    team: str


@router.post("/{id}/assign", response_model=InvestigationResponseEnvelope)
def assign_team(id: str, request: AssignTeamRequest):
    from backend.services.resolution_service import resolution_service
    try:
        state = resolution_service.assign_team(id, request.team)
        # Also trigger collaboration and Jira update automatically on assignment
        resolution_service.evaluate_meeting(id)
        resolution_service.update_jira(id)
        return InvestigationMapper.map_state_to_response(state)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/{id}/start-fix", response_model=InvestigationResponseEnvelope)
def start_fix(id: str):
    from backend.services.resolution_service import resolution_service
    try:
        state = resolution_service.start_fix(id)
        return InvestigationMapper.map_state_to_response(state)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/{id}/validate", response_model=InvestigationResponseEnvelope)
def validate_fix(id: str):
    from backend.services.resolution_service import resolution_service
    try:
        state = resolution_service.validate_fix(id)
        return InvestigationMapper.map_state_to_response(state)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/{id}/resolve", response_model=InvestigationResponseEnvelope)
def resolve_incident(id: str):
    from backend.services.resolution_service import resolution_service
    try:
        state = resolution_service.resolve_incident(id)
        return InvestigationMapper.map_state_to_response(state)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/{id}/close", response_model=InvestigationResponseEnvelope)
def close_incident(id: str):
    from backend.services.resolution_service import resolution_service
    try:
        state = resolution_service.close_incident(id)
        return InvestigationMapper.map_state_to_response(state)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))