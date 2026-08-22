from dataclasses import dataclass


@dataclass
class NextAction:

    agent: str

    action: str

    reason: str = ""