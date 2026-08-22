from dataclasses import dataclass, field


@dataclass
class BusinessFlow:

    name: str

    description: str = ""

    applications: list[str] = field(default_factory=list)

    business_agents: list[str] = field(default_factory=list)

    system_agents: list[str] = field(default_factory=list)

    playbook: str = ""