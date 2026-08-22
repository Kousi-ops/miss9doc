from dataclasses import dataclass, field
from typing import List


@dataclass
class TriageDecision:
    """
    Output produced by the Incident Triage Agent.
    """

    incident_summary: str = ""

    customer_goal: str = ""

    expected_outcome: str = ""

    actual_outcome: str = ""

    business_impact: str = ""

    priority: str = "P3"

    confidence: int = 0

    business_domains: List[str] = field(default_factory=list)

    business_flows: List[str] = field(default_factory=list)

    recommended_business_agents: List[str] = field(default_factory=list)

    recommended_system_agents: List[str] = field(default_factory=list)

    clarification_questions: List[str] = field(default_factory=list)

    reasoning: str = ""