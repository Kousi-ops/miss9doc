from backend.inventory.bootstrap import register_inventory

from backend.inventory.services.inventory_service import (
    inventory_service
)


def test_inventory():
    register_inventory()

    print()
    print("=" * 60)
    print("Applications")
    print("=" * 60)
    print()

    for app in inventory_service.list_applications():
        print(app)

    print()
    print("=" * 60)
    print("MySpot")
    print("=" * 60)
    print()

    print(
        inventory_service.get_application(
            "myspot"
        )
    )

    print()
    print("=" * 60)
    print("Databases")
    print("=" * 60)
    print()

    for db in inventory_service.list_databases():
        print(db)

    print()
    print("=" * 60)
    print("MySpot DB")
    print("=" * 60)
    print()

    print(
        inventory_service.get_database(
            "myspot-db"
        )
    )


if __name__ == "__main__":
    test_inventory()