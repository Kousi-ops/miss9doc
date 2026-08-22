from dataclasses import dataclass, field


@dataclass
class ConnectorResult:

    connector: str

    success: bool

    data: dict = field(default_factory=dict)

    errors: list = field(default_factory=list)

    execution_time: float = 0.0