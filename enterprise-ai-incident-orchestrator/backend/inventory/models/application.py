from dataclasses import dataclass, field
from typing import List, Optional


@dataclass
class Application:

    # ----------------------------
    # Basic Information
    # ----------------------------

    name: str
    display_name: str
    environment: str

    # ----------------------------
    # URLs
    # ----------------------------

    application_url: str
    health_url: str

    # ----------------------------
    # Authentication
    # ----------------------------

    authentication_type: str
    credential_name: str

    # ----------------------------
    # Related Inventory
    # ----------------------------

    database: Optional[str] = None

    cloudwatch: Optional[str] = None

    team: Optional[str] = None

    # ----------------------------
    # Business Knowledge
    # ----------------------------

    business_flows: List[str] = field(default_factory=list)

    runbooks: List[str] = field(default_factory=list)

    apis: List[str] = field(default_factory=list)

    tags: List[str] = field(default_factory=list)

    description: str = ""
