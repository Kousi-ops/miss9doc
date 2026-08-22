from backend.core.base_connector import BaseConnector
from backend.models.connector_result import ConnectorResult


class ApplicationConnector(BaseConnector):

    def __init__(self):
        super().__init__("ApplicationConnector")

    def connect(self):
        self.log("Connected to Application")

    def collect(self, app_name):
        if hasattr(app_name, "name") and isinstance(app_name.name, str):
            name_str = app_name.name
        elif isinstance(app_name, str):
            name_str = app_name
        else:
            name_str = str(app_name)

        name = name_str.lower().replace(" ", "_")
        if "barrier" in name:
            return ConnectorResult(
                connector="Application",
                success=False,
                target=app_name,
                data={
                    "health": "UNHEALTHY",
                    "status_code": 504,
                    "error": "API Timeout",
                    "active_sessions": 2,
                    "failed_transactions": 25
                }
            )
        elif "payment" in name:
            return ConnectorResult(
                connector="Application",
                success=True,
                target=app_name,
                data={
                    "health": "Healthy",
                    "status_code": 200,
                    "active_sessions": 48,
                    "failed_transactions": 1
                }
            )
        elif "notification" in name:
            return ConnectorResult(
                connector="Application",
                success=True,
                target=app_name,
                data={
                    "health": "Healthy",
                    "status_code": 200,
                    "active_sessions": 12,
                    "failed_transactions": 0
                }
            )
        else:
            return ConnectorResult(
                connector="Application",
                success=True,
                target=app_name,
                data={
                    "health": "Healthy",
                    "status_code": 200,
                    "active_sessions": 142,
                    "failed_transactions": 3
                }
            )


application_connector = ApplicationConnector()