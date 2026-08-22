from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from typing import Any


@dataclass
class InvestigationState:
    """
    Master investigation object.

    Every service, agent and connector updates this object.
    The UI also consumes this object.
    """

    # ------------------------------
    # Investigation
    # ------------------------------

    investigation_id: str

    status: str = "NEW"

    resolution_status: str = "NOT_ASSIGNED"

    assigned_team: str = ""

    meeting_status: str = "NOT_EVALUATED"

    jira_status: str = "OPEN"

    severity: str = "P3"

    owner: str = ""

    assigned_workspace: str = "Default"

    incident_source: str = "Dashboard"

    incident_type: str = "Customer Report"

    started_at: datetime = field(default_factory=datetime.utcnow)

    completed_at: datetime | None = None

    # ------------------------------
    # Customer Input
    # ------------------------------

    customer_issue: str = ""
    location: str = ""
    application: str = ""
    environment: str = "Production"
    priority: str = "Auto"

    # ------------------------------
    # AI Reasoning
    # ------------------------------

    customer_goal: str = ""
    business_flow: str = ""
    confidence: float = 0.0

    # ------------------------------
    # Planner
    # ------------------------------

    selected_business_agents: list[str] = field(default_factory=list)
    selected_system_agents: list[str] = field(default_factory=list)

    applications: list[str] = field(default_factory=list)
    databases: list[str] = field(default_factory=list)
    cloudwatch_groups: list[str] = field(default_factory=list)

    evidence_plan: dict = field(default_factory=dict)

    # ------------------------------
    # Live Execution
    # ------------------------------

    current_step: str = "Waiting"

    workflow: list[dict[str, Any]] = field(default_factory=list)

    timeline: list[dict[str, Any]] = field(default_factory=list)

    evidence: dict[str, Any] = field(default_factory=dict)
    
    evidence_results: dict = field(default_factory=dict)

    # ------------------------------
    # RCA / Incident Commander
    # ------------------------------

    root_cause: str = ""
    root_cause_component: str = ""
    recommendation: str = ""
    
    required_teams: list[str] = field(default_factory=list)
    confidence_decision: str = ""
    war_room_url: str = ""
    slack_channel: str = ""
    jira_ticket: str = ""

    # ------------------------------
    # Metadata
    # ------------------------------

    metadata: dict[str, Any] = field(default_factory=dict)

    def add_timeline_event(
        self,
        step: str,
        status: str,
        message: str
    ):

        self.timeline.append(
            {
                "timestamp": datetime.utcnow().isoformat(),
                "step": step,
                "status": status,
                "message": message
            }
        )

    def update_step(self, step: str):

        self.current_step = step

    def add_evidence(
        self,
        source: str,
        data: Any
    ):

        self.evidence[source] = data

    def mark_completed(self):

        self.status = "COMPLETED"

        self.completed_at = datetime.utcnow()