from pydantic import BaseModel
from typing import List, Dict, Any
from datetime import datetime


class TimelineEvent(BaseModel):
    id: str
    timestamp: str
    phase: str
    status: str
    message: str
    duration: str = ""


class ReasoningResponse(BaseModel):
    customer_goal: str
    business_flow: str
    application: str
    priority: str
    confidence: float
    intent: str
    entities: Dict[str, Any]
    risk_score: float
    recommended_playbook: str


class ExecutionStep(BaseModel):
    name: str
    status: str
    duration: str = ""


class ExecutionPlanResponse(BaseModel):
    estimated_duration: str
    execution_steps: List[ExecutionStep]
    databases: List[str]
    cloudwatch_groups: List[str]
    business_agents: List[str]
    system_agents: List[str]


class InvestigationMetadata(BaseModel):
    progress: int
    current_phase: str
    started_at: datetime
    estimated_completion: str


class InvestigationResponse(BaseModel):
    investigation_id: str
    status: str
    customer_issue: str
    resolution_status: str = "NOT_ASSIGNED"
    assigned_team: str = ""
    meeting_status: str = "NOT_EVALUATED"
    jira_status: str = "OPEN"
    timeline: List[TimelineEvent]

    reasoning: ReasoningResponse
    execution_plan: ExecutionPlanResponse
    metadata: InvestigationMetadata

    # Parallel Execution / Incident Commander
    evidence_results: Dict[str, Any] = {}
    required_teams: List[str] = []
    confidence_decision: str = ""
    root_cause_component: str = ""
    root_cause_reason: str = ""
    correlation_summary: str = ""
    war_room_url: str = ""
    jira_ticket: str = ""
    slack_channel: str = ""


class InvestigationResponseEnvelope(BaseModel):
    success: bool
    api_version: str = "v1"
    timestamp: datetime
    data: InvestigationResponse
