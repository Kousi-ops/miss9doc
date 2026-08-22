from backend.registry.connector_bootstrap import (
    register_connectors
)

from backend.agents.business_agents.transaction_agent import (
    transaction_agent
)


class DummyState:

    description = (
        "Payment completed but barrier didn't open."
    )


def test_transaction_agent():
    register_connectors()

    result = transaction_agent.execute(
        DummyState()
    )

    print()
    print("=" * 60)
    print("Agent")
    print(result.agent_name)

    print()
    print("Observations")

    for obs in result.observations:
        print(obs.title)
        print(obs.description)

    print()
    print("Evidence")

    for evidence in result.evidence:
        print(evidence.source)
        print(evidence.value)

    print()
    print("SUCCESS")
    assert result.agent_name == "TransactionAgent"


if __name__ == "__main__":
    test_transaction_agent()