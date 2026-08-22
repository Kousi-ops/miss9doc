from dataclasses import dataclass


@dataclass
class Recommendation:

    title: str

    description: str

    priority: str = "Medium"