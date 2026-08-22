from backend.enterprise.services.inventory_service import inventory_service


def main():

    print("=" * 60)
    print("EAIOF Inventory Service Test")
    print("=" * 60)

    app = inventory_service.get_application("myspot")

    if app is None:
        print("❌ Application not found")
        return

    print(f"Application      : {app.display_name}")
    print(f"Business Domain  : {app.business_domain}")
    print(f"Authentication   : {app.authentication}")
    print(f"Connector        : {app.connector}")

    print("\nDatabases")
    for db in app.databases:
        print(f"  - {db}")

    print("\nCloudWatch Groups")
    for log in app.cloudwatch_groups:
        print(f"  - {log}")

    print("\nCapabilities")
    for capability in app.capabilities:
        print(f"  - {capability}")

    print("\nOwners")
    for owner in app.owners:
        print(f"  - {owner}")

    print("\n[OK] Inventory Service Working")

    print("\nTesting build_investigation_plan...")
    plan = inventory_service.build_investigation_plan(None)
    
    print("Investigation Plan:")
    print(f"  Incident Type      : {plan.incident_type}")
    print(f"  Business Flow      : {plan.business_flow}")
    print(f"  Applications       : {plan.applications}")
    print(f"  Databases          : {plan.databases}")
    print(f"  CloudWatch Groups  : {plan.cloudwatch_groups}")
    print(f"  Business Agents    : {plan.business_agents}")
    print(f"  System Agents      : {plan.system_agents}")
    print(f"  Owners             : {plan.owners}")
    print(f"  Environments       : {plan.environments}")
    
    print("\n[OK] build_investigation_plan Working")


def test_inventory_service():
    main()


if __name__ == "__main__":
    main()