from dataclasses import dataclass


@dataclass
class ExecutionMetrics:

    execution_time: float = 0.0

    retries: int = 0

    connector_calls: int = 0

    records_processed: int = 0