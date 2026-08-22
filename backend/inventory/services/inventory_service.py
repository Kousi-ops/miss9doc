from backend.inventory.repository.inventory_repository import (
    inventory_repository
)


class InventoryService:

    # ---------------------------------

    def get_application(
        self,
        application_name: str
    ):

        return inventory_repository.get_application(
            application_name
        )

    # ---------------------------------

    def list_applications(self):

        return inventory_repository.list_applications()

    # ---------------------------------

    def get_database(
        self,
        database_name: str
    ):

        return inventory_repository.get_database(
            database_name
        )

    # ---------------------------------

    def list_databases(self):

        return inventory_repository.list_databases()


inventory_service = InventoryService()

