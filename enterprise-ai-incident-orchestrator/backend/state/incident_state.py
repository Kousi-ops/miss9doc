from dataclasses import dataclass, field
from typing import Dict, List
from backend.models.execution_plan import ExecutionPlan


@dataclass
class IncidentState:

    execution_plan: ExecutionPlan | None = None

    # -------------------------
    # Incident Information
    # -------------------------

    incident_id: str = ""

    ticket_reference: str = ""

    description: str = ""

    source: str = ""

    application: str = ""

    business_service: str = ""

    location: str = ""

    impact_scope: str = ""

    severity: str = ""

    status: str = "Detected"

    phase: str = "Incident Intake"

    # -------------------------
    # Investigation
    # -------------------------

    affected_systems: List[str] = field(default_factory=list)

    cloudwatch_findings: Dict = field(default_factory=dict)

    db_findings: Dict = field(default_factory=dict)

    app_findings: Dict = field(default_factory=dict)

    infrastructure_findings: Dict = field(default_factory=dict)

    api_findings: Dict = field(default_factory=dict)

    # -------------------------
    # RCA
    # -------------------------

    historical_matches: List = field(default_factory=list)

    root_cause: str = ""

    confidence: int = 0

    recommendations: List[str] = field(default_factory=list)

    # -------------------------
    # Collaboration
    # -------------------------

    jira_ticket: str = ""

    slack_channel: str = ""

    war_room_url: str = ""

    oncall_engineer: str = ""

    meeting_minutes: List = field(default_factory=list)

    # -------------------------
    # Validation
    # -------------------------

    fix_status: str = ""
    incident_type: str = ""

    investigation_strategy: str = ""
    approval_status: str = ""

    validation_status: str = ""

    retest_status: str = ""

    # -------------------------
    # Reporting
    # -------------------------

    executive_summary: str = ""

    customer_update: str = ""

    metrics: Dict = field(default_factory=dict)

    timeline: List = field(default_factory=list)
    incident_summary: str = ""

    customer_goal: str = ""

    expected_outcome: str = ""

    actual_outcome: str = ""

    business_impact: str = ""

    priority: str = "P3"

    confidence: int = 0

    business_domains: list = field(default_factory=list)

    business_flows: list = field(default_factory=list)

    recommended_business_agents: list = field(default_factory=list)

    recommended_system_agents: list = field(default_factory=list)

    clarification_questions: list = field(default_factory=list)

    reasoning: str = ""