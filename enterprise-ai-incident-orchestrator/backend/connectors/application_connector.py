from backend.core.base_connector import BaseConnector
from backend.models.connector_result import (
    ConnectorResult
)


class ApplicationConnector(BaseConnector):

    def __init__(self):

        super().__init__("ApplicationConnector")

    def connect(self):

        self.log("Connected to Application")

    def collect(self, application):

        return ConnectorResult(

            connector="Application",

            success=True,

            target=application.name,

            data={

                "health": "Healthy",

                "active_sessions": 142,

                "failed_transactions": 3

            }

        )


application_connector = ApplicationConnector()