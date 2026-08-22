from dataclasses import dataclass


@dataclass
class Evidence:

    source: str

    category: str

    key: str

    value: str

    confidence: int = 100