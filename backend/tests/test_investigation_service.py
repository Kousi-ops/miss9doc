from backend.services.investigation_service import investigation_service


def main():

    state = investigation_service.create_investigation(
        customer_issue="Customer paid successfully but barrier did not open.",
        location="1205"
    )

    print("=" * 70)
    print("EAIOF Investigation Service Test")
    print("=" * 70)

    print(f"Investigation ID : {state.investigation_id}")
    print(f"Status           : {state.status}")
    print(f"Customer Issue   : {state.customer_issue}")
    print(f"Location         : {state.location}")

    print()
    print("----------- AI Reasoning -----------")

    print(f"Customer Goal    : {state.customer_goal}")
    print(f"Business Flow    : {state.business_flow}")
    print(f"Application      : {state.application}")
    print(f"Priority         : {state.priority}")
    print(f"Confidence       : {state.confidence}")

    print()
    print("----------- Timeline -----------")

    for event in state.timeline:
        print(
            f"[{event['status']}] "
            f"{event['step']} - "
            f"{event['message']}"
        )

    print()
    print("SUCCESS")


def test_investigation_service():
    main()


if __name__ == "__main__":
    main()