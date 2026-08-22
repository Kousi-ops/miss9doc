from dataclasses import dataclass, field


@dataclass
class ReasoningResult:

    customer_goal: str = ""

    business_flow: str = ""

    application: str = ""

    investigation_type: str = ""

    priority: str = "P3"

    confidence: float = 0.0

    business_agents: list[str] = field(default_factory=list)

    system_agents: list[str] = field(default_factory=list)

    reasoning_steps: list[str] = field(default_factory=list)
