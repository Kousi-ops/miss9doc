from backend.core.base_connector import BaseConnector


class DatabaseConnector(BaseConnector):

    def __init__(self):
        super().__init__("DatabaseConnector")

    def connect(self):
        self.log("Connected to Database")

    def collect(self, database_name: str):
        name = database_name.lower().replace(" ", "_")
        return {
            "database": database_name,
            "status": "ONLINE",
            "failed_transactions": 0,
            "last_error": "None",
            "active_connections": 12 if "barrier" in name else 42
        }


database_connector = DatabaseConnector()