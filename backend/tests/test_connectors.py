from backend.registry.connector_bootstrap import register_connectors
from backend.registry.connector_registry import connector_registry


def main():

    print("=" * 60)
    print("EAIOF Connector Registry Test")
    print("=" * 60)

    # Register all connectors
    register_connectors()

    print("\nRegistered Connectors")
    print("-" * 60)

    for connector in connector_registry.list_connectors():
        print(f"- {connector}")

    print("\nTesting Application Connector")
    print("-" * 60)

    app_connector = connector_registry.get("Application")

    class DummyApplication:
        name = "myspot"
        url = "http://myspot.internal"

    result = app_connector.collect(DummyApplication())

    print(result)

    print("\nTesting Database Connector")
    print("-" * 60)

    db_connector = connector_registry.get("Database")

    result = db_connector.collect("myspot-db-prod")

    print(result)

    print("\nTesting CloudWatch Connector")
    print("-" * 60)

    cw_connector = connector_registry.get("CloudWatch")

    result = cw_connector.collect("/aws/ecs/myspot-prod")

    print(result)

    print("\nAll Connector Tests Passed")


def test_connectors():
    main()


if __name__ == "__main__":
    main()