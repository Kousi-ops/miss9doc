from dataclasses import dataclass, field


@dataclass
class Application:

    name: str

    display_name: str

    description: str = ""

    business_domain: str = ""

    authentication: str = ""

    connector: str = ""

    url: str = ""

    databases: list[str] = field(default_factory=list)

    cloudwatch_groups: list[str] = field(default_factory=list)

    environments: list[str] = field(default_factory=list)

    owners: list[str] = field(default_factory=list)

    capabilities: list[str] = field(default_factory=list)