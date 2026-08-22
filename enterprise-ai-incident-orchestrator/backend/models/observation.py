from dataclasses import dataclass


@dataclass
class Observation:

    title: str

    description: str

    severity: str = "INFO"

    source: str = ""

    timestamp: str = ""