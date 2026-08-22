from backend.core.business_agent import BusinessAgent

from backend.enterprise.services.inventory_service import (
    inventory_service
)

from backend.registry.connector_registry import (
    connector_registry
)

from backend.models.agent_result import AgentResult
from backend.models.observation import Observation
from backend.models.evidence import Evidence


class TransactionAgent(BusinessAgent):

    def __init__(self):

        super().__init__("TransactionAgent")

    def execute(self, state):

        result = AgentResult()

        result.agent_name = self.name

        #
        # Resolve application
        #

        plan = inventory_service.build_investigation_plan(
            state
        )

        #
        # Application
        #

        application_connector = connector_registry.get(
            "Application"
        )

        application = inventory_service.get_application(
            plan.applications[0]
        )

        app_result = application_connector.collect(
            application
        )

        #
        # Database
        #

        database_connector = connector_registry.get(
            "Database"
        )

        #
        # CloudWatch
        #

        cloudwatch_connector = connector_registry.get(
            "CloudWatch"
        )

        #
        # Observation
        #

        result.observations.append(

            Observation(

                title="Transaction Investigation",

                description="Enterprise systems investigated.",

                severity="INFO"
            )

        )

        #
        # Evidence
        #

        result.evidence.append(

            Evidence(

                source="Application",

                category="Health",

                key="Application",

                value=str(app_result)
            )

        )

        for database in plan.databases:

            db_result = database_connector.collect(
                database
            )

            result.evidence.append(

                Evidence(

                    source="Database",

                    category="Database",

                    key="Database",

                    value=str(db_result)
                )

            )

        for log_group in plan.cloudwatch_groups:

            log_result = cloudwatch_connector.collect(
                log_group
            )

            result.evidence.append(

                Evidence(

                    source="CloudWatch",

                    category="Logs",

                    key="CloudWatch",

                    value=str(log_result)
                )

            )


        return result


transaction_agent = TransactionAgent()