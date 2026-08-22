from backend.services.reasoning.reasoning_service import reasoning_service
from backend.services.investigation_planner import investigation_planner


def main():

    print("=" * 70)
    print("EAIOF Investigation Planner Test")
    print("=" * 70)

    # Customer Incident
    customer_issue = "Customer paid successfully but barrier did not open."

    # Step 1 - AI Reasoning
    reasoning = reasoning_service.reason(customer_issue)

    # Step 2 - Build Investigation Plan
    plan = investigation_planner.build_plan(reasoning)

    print("\n========== AI Reasoning ==========")
    print(f"Customer Goal      : {reasoning.customer_goal}")
    print(f"Business Flow      : {reasoning.business_flow}")
    print(f"Application        : {reasoning.application}")
    print(f"Investigation Type : {reasoning.investigation_type}")
    print(f"Priority           : {reasoning.priority}")
    print(f"Confidence         : {reasoning.confidence}")

    print("\n========== Investigation Plan ==========")

    print(f"Investigation Type : {plan.investigation_type}")
    print(f"Priority           : {plan.priority}")
    print(f"Estimated Duration : {plan.estimated_duration}")

    print("\nApplications")
    for app in plan.applications:
        print(f"  - {app}")

    print("\nDatabases")
    for db in plan.databases:
        print(f"  - {db}")

    print("\nCloudWatch Groups")
    for log in plan.cloudwatch_groups:
        print(f"  - {log}")

    print("\nBusiness Agents")
    for agent in plan.business_agents:
        print(f"  - {agent}")

    print("\nSystem Agents")
    for agent in plan.system_agents:
        print(f"  - {agent}")

    print("\nExecution Order")
    for i, step in enumerate(plan.execution_order, start=1):
        print(f"  {i}. {step}")

    print("\nSUCCESS")


def test_investigation_planner():
    main()


if __name__ == "__main__":
    main()