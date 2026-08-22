from dataclasses import dataclass, field
from typing import Dict, Any


@dataclass
class Environment:
    name: str
    description: str = ""
    cloud_provider: str = ""
    region: str = ""
    status: str = "Active"
    metadata: Dict[str, Any] = field(default_factory=dict)
