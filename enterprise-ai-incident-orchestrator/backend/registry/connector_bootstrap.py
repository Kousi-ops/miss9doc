from backend.registry.connector_registry import connector_registry

from backend.connectors.application_connector import application_connector
from backend.connectors.database_connector import database_connector
from backend.connectors.cloudwatch_connector import cloudwatch_connector


def register_connectors():

    connector_registry.register(
        "Application",
        application_connector
    )

    connector_registry.register(
        "Database",
        database_connector
    )

    connector_registry.register(
        "CloudWatch",
        cloudwatch_connector
    )