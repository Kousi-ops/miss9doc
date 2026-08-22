from pydantic import BaseModel
from typing import List, Dict


class InvestigationResponse(BaseModel):

    investigation_id: str

    status: str

    customer_issue: str

    customer_goal: str

    business_flow: str

    application: str

    priority: str

    confidence: float

    timeline: List[Dict]

    business_agents: List[str]

    system_agents: List[str]
