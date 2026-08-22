from datetime import datetime
from backend.services.investigation_service import investigation_service
from backend.services.collaboration_service import collaboration_service


class ResolutionService:
    """
    Coordinates incident resolution flow transitions and updates state.
    """

    def assign_team(self, investigation_id: str, team: str):
        state = investigation_service.get_investigation(investigation_id)
        if not state:
            raise ValueError("Investigation not found")

        state.assigned_team = team
        state.resolution_status = "ASSIGNED"
        state.add_timeline_event(
            step="Resolution",
            status="SUCCESS",
            message=f"{team} Assigned"
        )
        return state

    def update_jira(self, investigation_id: str):
        state = investigation_service.get_investigation(investigation_id)
        if not state:
            raise ValueError("Investigation not found")

        state.jira_status = "UPDATED"
        state.add_timeline_event(
            step="Resolution",
            status="SUCCESS",
            message="Jira Ticket Updated"
        )
        return state

    def evaluate_meeting(self, investigation_id: str):
        state = investigation_service.get_investigation(investigation_id)
        if not state:
            raise ValueError("Investigation not found")

        # Mock list of affected teams derived from incident context/owners
        teams = ["Database Team"]
        if state.application:
            teams.append("App Team")
        if state.priority == "P1":
            teams.append("Operations")

        state.meeting_status = collaboration_service.evaluate_meeting_requirement(teams)
        state.add_timeline_event(
            step="Resolution",
            status="SUCCESS",
            message=f"Collaboration Meeting Evaluated: {state.meeting_status}"
        )
        return state

    def start_fix(self, investigation_id: str):
        state = investigation_service.get_investigation(investigation_id)
        if not state:
            raise ValueError("Investigation not found")

        state.resolution_status = "FIX_STARTED"
        state.add_timeline_event(
            step="Resolution",
            status="SUCCESS",
            message="Fix Started"
        )
        return state

    def validate_fix(self, investigation_id: str):
        state = investigation_service.get_investigation(investigation_id)
        if not state:
            raise ValueError("Investigation not found")

        state.resolution_status = "VALIDATION_PASSED"
        state.add_timeline_event(
            step="Resolution",
            status="SUCCESS",
            message="Validation Passed"
        )
        return state

    def resolve_incident(self, investigation_id: str):
        state = investigation_service.get_investigation(investigation_id)
        if not state:
            raise ValueError("Investigation not found")

        state.resolution_status = "RESOLVED"
        state.add_timeline_event(
            step="Resolution",
            status="SUCCESS",
            message="Incident Resolved"
        )
        return state

    def close_incident(self, investigation_id: str):
        state = investigation_service.get_investigation(investigation_id)
        if not state:
            raise ValueError("Investigation not found")

        state.resolution_status = "CLOSED"
        state.mark_completed()
        state.update_step("Closed")
        state.add_timeline_event(
            step="Resolution",
            status="SUCCESS",
            message="Investigation Closed"
        )
        return state


resolution_service = ResolutionService()
