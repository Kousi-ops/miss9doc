from dataclasses import dataclass


@dataclass
class Owner:

    team: str

    email: str = ""

    slack_channel: str = ""

    oncall_group: str = ""