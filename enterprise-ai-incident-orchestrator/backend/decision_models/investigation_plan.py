from dataclasses import dataclass, field
from typing import List


@dataclass
class InvestigationPlan:
    """
    Execution plan generated after triage.
    """

    execution_id: str = ""

    priority: str = "P3"

    business_agents: List[str] = field(default_factory=list)

    system_agents: List[str] = field(default_factory=list)

    execution_order: List[str] = field(default_factory=list)

    parallel_groups: List[List[str]] = field(default_factory=list)

    notes: str = ""