from typing import Dict

from backend.inventory.models.application import Application
from backend.inventory.models.database import Database



class InventoryRepository:

    def __init__(self):

        self.applications: Dict[str, Application] = {}
        self.databases: Dict[str, Database] = {}


    # ---------------------------------

    def register_application(
        self,
        application: Application
    ):

        self.applications[
            application.name.lower()
        ] = application

    # ---------------------------------

    def get_application(
        self,
        application_name: str
    ):

        return self.applications.get(
            application_name.lower()
        )

    # ---------------------------------

    def list_applications(self):

        return list(

            self.applications.values()

        )

    # ---------------------------------

    def register_database(
        self,
        database: Database
    ):

        self.databases[
            database.name.lower()
        ] = database

    # ---------------------------------

    def get_database(
        self,
        database_name: str
    ):

        return self.databases.get(
            database_name.lower()
        )

    # ---------------------------------

    def list_databases(self):

        return list(
            self.databases.values()
        )


inventory_repository = InventoryRepository()

