from backend.core.base_connector import BaseConnector


class DatabaseConnector(BaseConnector):

    def __init__(self):

        super().__init__("DatabaseConnector")

    def connect(self):

        self.log("Connected to Database")

    def collect(self, database_name):

        return {

            "database": database_name,

            "status": "ONLINE",

            "failed_transactions": 2,

            "last_error":

            "Barrier transaction timeout",

            "active_connections": 85
        }


database_connector = DatabaseConnector()