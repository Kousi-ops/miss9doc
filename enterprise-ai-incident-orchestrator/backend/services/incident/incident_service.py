from typing import Optional

from backend.state.incident_state import IncidentState


class IncidentService:
    """
    Manages the active incident state for the platform.

    Future Enhancements:
    --------------------
    - Persist to database
    - Support multiple concurrent incidents
    - Redis caching
    - Event publishing
    """

    def __init__(self):
        self._current_incident: Optional[IncidentState] = None

    # -----------------------------------
    # Incident Lifecycle
    # -----------------------------------

    def create_incident(self, incident: IncidentState) -> IncidentState:
        """Create a new active incident."""
        self._current_incident = incident
        return self._current_incident

    def get_current_incident(self) -> Optional[IncidentState]:
        """Return the current active incident."""
        return self._current_incident

    def update_incident(self, incident: IncidentState) -> IncidentState:
        """Update the active incident."""
        self._current_incident = incident
        return self._current_incident

    def close_incident(self):
        """Mark incident as closed."""
        if self._current_incident:
            self._current_incident.status = "Closed"
            self._current_incident.phase = "Closed"

    def reset_incident(self):
        """Remove current incident."""
        self._current_incident = None

    # -----------------------------------
    # Helper Methods
    # -----------------------------------

    def incident_exists(self) -> bool:
        return self._current_incident is not None

    def get_status(self) -> str:
        if self._current_incident:
            return self._current_incident.status
        return "No Active Incident"

    def get_phase(self) -> str:
        if self._current_incident:
            return self._current_incident.phase
        return "N/A"

    def add_timeline_event(
        self,
        agent: str,
        action: str,
        details
    ):
        """Append an event to the incident timeline."""

        if not self._current_incident:
            return

        self._current_incident.timeline.append(
            {
                "agent": agent,
                "action": action,
                "details": details
            }
        )

    def update_metrics(
        self,
        key: str,
        value
    ):
        """Update dashboard metrics."""

        if not self._current_incident:
            return

        self._current_incident.metrics[key] = value


# -------------------------------------------------
# Singleton Instance
# -------------------------------------------------

incident_service = IncidentService()