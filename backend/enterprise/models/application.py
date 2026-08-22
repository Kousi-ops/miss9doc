from dataclasses import dataclass, field
from typing import List


@dataclass
class Application:
    name: str
    owner: str = ""
    environments: List[str] = field(default_factory=list)
    cloudwatch_groups: List[str] = field(default_factory=list)
    databases: List[str] = field(default_factory=list)
    business_flows: List[str] = field(default_factory=list)


@dataclass
class MySpot(Application):
    name: str = "MySpot"
    owner: str = "Transit Operations"
    environments: List[str] = field(
        default_factory=lambda: ["production", "staging", "development"]
    )
    cloudwatch_groups: List[str] = field(
        default_factory=lambda: ["/aws/ecs/myspot-prod", "/aws/ecs/myspot-staging"]
    )
    databases: List[str] = field(
        default_factory=lambda: ["myspot-db-prod", "myspot-db-staging"]
    )
    business_flows: List[str] = field(
        default_factory=lambda: ["Parking Transaction", "Location Services"]
    )


# Mapping of logical names to Python concrete classes
APPLICATION_CLASSES = {
    "myspot": MySpot,
}
