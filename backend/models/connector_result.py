from dataclasses import dataclass, field


@dataclass
class ConnectorResult:

    connector: str

    success: bool

    target: str

    data: dict = field(default_factory=dict)

    errors: list[str] = field(default_factory=list)

    execution_time: float = 0.0