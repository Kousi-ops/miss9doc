class EAIOFException(Exception):
    """Base framework exception."""


class AgentExecutionException(EAIOFException):
    pass


class ConnectorException(EAIOFException):
    pass


class ReasoningException(EAIOFException):
    pass