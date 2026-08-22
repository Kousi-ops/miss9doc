from dataclasses import dataclass, field
from typing import List, Dict, Any


@dataclass
class ExecutionPlan:
    """
    Execution plan generated after triage.
    """

    execution_id: str = ""

    investigation_type: str = ""

    priority: str = "P3"

    applications: List[str] = field(default_factory=list)

    databases: List[str] = field(default_factory=list)

    cloudwatch_groups: List[str] = field(default_factory=list)

    business_agents: List[str] = field(default_factory=list)

    system_agents: List[str] = field(default_factory=list)

    execution_order: List[str] = field(default_factory=list)

    parallel_groups: List[List[str]] = field(default_factory=list)

    notes: str = ""

    estimated_duration: str = "2 minutes"

    evidence_plan: Dict[str, Any] = field(default_factory=dict)