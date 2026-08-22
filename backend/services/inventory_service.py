from backend.enterprise.inventory.applications.myspot import MYSPOT
from backend.enterprise.inventory.applications.payment_gateway import PAYMENT_GATEWAY
from backend.enterprise.inventory.applications.barrier_controller import BARRIER_CONTROLLER
from backend.enterprise.inventory.applications.notification_service import NOTIFICATION_SERVICE
from backend.models.application import Application
from backend.models.investigation_plan import InvestigationPlan


class InventoryService:
    """
    Enterprise Inventory Service

    Responsible for resolving enterprise assets used during an investigation.
    """

    def __init__(self):
        self._applications = {
            "myspot": MYSPOT,
            "payment_gateway": PAYMENT_GATEWAY,
            "barrier_controller": BARRIER_CONTROLLER,
            "notification_service": NOTIFICATION_SERVICE,
        }
        # Business flow mapping to application names
        self._business_flows = {
            "parking transaction": ["myspot", "payment_gateway", "barrier_controller", "notification_service"],
            "parking exit": ["myspot", "payment_gateway", "barrier_controller", "notification_service"],
            "complete parking exit": ["myspot", "payment_gateway", "barrier_controller", "notification_service"],
        }

    def get_application(self, application_name: str) -> Application | None:
        if not application_name:
            return None
        return self._applications.get(application_name.lower().replace(" ", "_"))

    def get_all_applications(self):
        return list(self._applications.values())

    def get_business_flow_applications(self, flow_name: str) -> list[Application]:
        app_names = self._business_flows.get(flow_name.lower(), ["myspot"])
        apps = []
        for name in app_names:
            app = self.get_application(name)
            if app:
                apps.append(app)
        return apps

    def build_investigation_plan(self, state):
        # Default fallback
        application = self.get_application("myspot")
        plan = InvestigationPlan()
        plan.incident_type = "Transaction"
        plan.business_flow = "Parking Transaction"
        plan.applications.append(application.name)
        plan.databases.extend(application.databases)
        plan.cloudwatch_groups.extend(application.cloudwatch_groups)

        plan.business_agents.extend(["TransactionAgent"])
        plan.system_agents.extend([
            "ApplicationAgent",
            "DatabaseAgent",
            "CloudWatchAgent"
        ])
        plan.owners.extend(application.owners)
        plan.environments.extend(application.environments)
        return plan

    def resolve_application(self, incident_state) -> Application | None:
        if incident_state.application:
            return self.get_application(incident_state.application)
        return None

    def resolve_business_flow(self, incident_state):
        return incident_state.business_flows

    def resolve_capabilities(self, application_name):
        app = self.get_application(application_name)
        return app.capabilities if app else []

    def resolve_cloudwatch_groups(self, application_name):
        app = self.get_application(application_name)
        return app.cloudwatch_groups if app else []

    def resolve_databases(self, application_name):
        app = self.get_application(application_name)
        return app.databases if app else []

    def resolve_owners(self, application_name):
        app = self.get_application(application_name)
        return app.owners if app else []


inventory_service = InventoryService()