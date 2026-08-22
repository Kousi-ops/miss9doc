from dataclasses import dataclass


@dataclass
class Location:

    code: str

    name: str

    region: str = ""

    timezone: str = ""