import logging

logger = logging.getLogger(__name__)


class ConnectorRegistry:

    def __init__(self):
        self._connectors = {}

    def register(self, name, connector):
        self._connectors[name] = connector
        logger.info(f"Registered Connector: {name}")

    def get(self, name):
        connector = self._connectors.get(name)

        if connector is None:
            raise ValueError(f"{name} connector not found.")

        return connector

    def list_connectors(self):
        return list(self._connectors.keys())


# ---------------------------------
# Create Singleton
# ---------------------------------

connector_registry = ConnectorRegistry()


def register_connector(name: str):
    """
    Decorator for auto-registering connector instances.
    """

    def decorator(cls):
        instance = cls()
        connector_registry.register(name, instance)
        return cls

    return decorator