from dataclasses import dataclass, field
from typing import Dict, Any


@dataclass
class Location:
    name: str
    description: str = ""
    region: str = ""
    timezone: str = "UTC"
    status: str = "Active"
    metadata: Dict[str, Any] = field(default_factory=dict)
