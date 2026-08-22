from dataclasses import dataclass, field
from typing import Dict, List, Any


@dataclass
class BusinessFlow:
    name: str
    description: str = ""
    steps: List[str] = field(default_factory=list)
    critical_path: List[str] = field(default_factory=list)
    owner: str = ""
    business_service: str = ""
    metadata: Dict[str, Any] = field(default_factory=dict)
