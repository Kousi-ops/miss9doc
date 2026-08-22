from backend.enterprise.inventory.applications.myspot import MYSPOT
from backend.models.application import Application
from backend.models.investigation_plan import (
    InvestigationPlan
)



class InventoryService:
    """
    Enterprise Inventory Service

    Responsible for resolving enterprise assets
    used during an investigation.
    """

    def __init__(self):

        self._applications = {
            "myspot": MYSPOT
        }

    # ----------------------------------------------------

    def get_application(
        self,
        application_name: str
    ) -> Application | None:

        return self._applications.get(
            application_name.lower()
        )

    # ----------------------------------------------------

    def build_investigation_plan(
        self,
        state
    ):

        application = self.get_application(
            "myspot"
        )

        plan = InvestigationPlan()

        plan.incident_type = "Transaction"

        plan.business_flow = "Parking Transaction"

        plan.applications.append(
            application.name
        )

        plan.databases.extend(
            application.databases
        )

        plan.cloudwatch_groups.extend(
            application.cloudwatch_groups
        )

        plan.business_agents.extend([
            "TransactionAgent"
        ])

        plan.system_agents.extend([
            "ApplicationAgent",
            "DatabaseAgent",
            "CloudWatchAgent"
        ])

        plan.owners.extend(
            application.owners
        )

        plan.environments.extend(
            application.environments
        )

        return plan

    # ----------------------------------------------------

    def get_all_applications(self):

        return list(
            self._applications.values()
        )

    # ----------------------------------------------------

    def resolve_application(
        self,
        incident_state
    ) -> Application | None:

        if incident_state.application:

            return self.get_application(
                incident_state.application
            )

        #
        # Future
        #
        # Ask Reasoning Engine
        # Detect application from description
        #

        return None

    # ----------------------------------------------------

    def resolve_business_flow(
        self,
        incident_state
    ):

        #
        # Version 1
        #

        return incident_state.business_flows

    # ----------------------------------------------------

    def resolve_capabilities(
        self,
        application_name
    ):

        app = self.get_application(
            application_name
        )

        if app is None:

            return []

        return app.capabilities

    # ----------------------------------------------------

    def resolve_cloudwatch_groups(
        self,
        application_name
    ):

        app = self.get_application(
            application_name
        )

        if app is None:

            return []

        return app.cloudwatch_groups

    # ----------------------------------------------------

    def resolve_databases(
        self,
        application_name
    ):

        app = self.get_application(
            application_name
        )

        if app is None:

            return []

        return app.databases

    # ----------------------------------------------------

    def resolve_owners(
        self,
        application_name
    ):

        app = self.get_application(
            application_name
        )

        if app is None:

            return []

        return app.owners


inventory_service = InventoryService()