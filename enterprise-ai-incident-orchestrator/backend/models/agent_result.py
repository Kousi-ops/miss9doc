from dataclasses import dataclass, field

from backend.models.observation import Observation
from backend.models.evidence import Evidence
from backend.models.recommendation import Recommendation
from backend.models.next_action import NextAction
from backend.models.execution_metrics import ExecutionMetrics


@dataclass
class AgentResult:

    success: bool = True

    agent_name: str = ""

    category: str = ""

    confidence: int = 0

    observations: list[Observation] = field(default_factory=list)

    evidence: list[Evidence] = field(default_factory=list)

    recommendations: list[Recommendation] = field(default_factory=list)

    next_actions: list[NextAction] = field(default_factory=list)

    metrics: ExecutionMetrics = field(
        default_factory=ExecutionMetrics
    )

    error_message: str = ""