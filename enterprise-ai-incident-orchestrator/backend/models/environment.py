from dataclasses import dataclass


@dataclass
class Environment:

    name: str

    aws_account: str = ""

    region: str = ""

    cloudwatch_prefix: str = ""