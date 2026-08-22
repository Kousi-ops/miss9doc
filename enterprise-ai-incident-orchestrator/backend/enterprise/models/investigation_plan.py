from dataclasses import dataclass, field


@dataclass
class InvestigationPlan:

    incident_type: str = ""

    business_flow: str = ""

    applications: list[str] = field(default_factory=list)

    databases: list[str] = field(default_factory=list)

    cloudwatch_groups: list[str] = field(default_factory=list)

    business_agents: list[str] = field(default_factory=list)

    system_agents: list[str] = field(default_factory=list)

    collaboration_agents: list[str] = field(default_factory=list)

    owners: list[str] = field(default_factory=list)

    environments: list[str] = field(default_factory=list)

    priority: str = "P3"