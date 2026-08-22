from dataclasses import dataclass


@dataclass
class AgentContext:

    incident_id: str

    execution_id: str

    correlation_id: str

    initiated_by: str = "EAIOF"

    environment: str = "PROD"