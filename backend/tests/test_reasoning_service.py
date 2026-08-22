import sys
from backend.services.reasoning.reasoning_service import reasoning_service


def main():
    # Configure stdout to use UTF-8 to prevent UnicodeEncodeError on Windows
    if sys.platform == "win32":
        sys.stdout.reconfigure(encoding="utf-8")

    result = reasoning_service.reason(
        "Customer paid successfully but barrier did not open."
    )

    print("=" * 60)
    print("EAIOF AI Reasoning Test")
    print("=" * 60)

    print(f"Goal          : {result.customer_goal}")
    print(f"Flow          : {result.business_flow}")
    print(f"Application   : {result.application}")
    print(f"Investigation : {result.investigation_type}")
    print(f"Priority      : {result.priority}")
    print(f"Confidence    : {result.confidence}")

    print("\nBusiness Agents")
    for agent in result.business_agents:
        print("  ✔", agent)

    print("\nSystem Agents")
    for agent in result.system_agents:
        print("  ✔", agent)

    print("\nReasoning Steps")
    for step in result.reasoning_steps:
        print("  •", step)


def test_reasoning_service():
    main()


if __name__ == "__main__":
    main()
