from backend.core.base_agent import BaseAgent
from backend.enterprise.services.inventory_service import inventory_service


class BusinessAgent(BaseAgent):

    def __init__(self, name):

        super().__init__(name)

    def execute(self, state):
        return self.collect_business_evidence(state)

    def collect_business_evidence(
        self,
        state
    ):
        self.log(f"Collecting business evidence using lookup pipeline for Business Flows: {state.business_flows}")

        if state.business_flows:
            for flow_name in state.business_flows:
                context = inventory_service.resolve_flow(flow_name)

                # Check resolved application
                app = context.get("application")
                if app:
                    if not state.application:
                        state.application = app.name
                        self.log(f"Resolved Application: {app.name}")

                # Check resolved location
                locs = context.get("locations")
                if locs and not state.location:
                    state.location = locs[0].name
                    self.log(f"Resolved Location: {state.location}")

                # Check business service from business flow itself
                flow = context.get("business_flow")
                if flow and flow.business_service and not state.business_service:
                    state.business_service = flow.business_service

                # Check ownership mapping
                ownership = context.get("ownership")
                if ownership:
                    if "slack_channel" in ownership and not state.slack_channel:
                        state.slack_channel = ownership["slack_channel"]
                        self.log(f"Resolved Slack Channel: {state.slack_channel}")
                    if "oncall_engineer" in ownership and not state.oncall_engineer:
                        state.oncall_engineer = ownership["oncall_engineer"]
                        self.log(f"Resolved Oncall Engineer: {state.oncall_engineer}")
                    if "owner" in ownership and not state.business_service:
                        state.business_service = ownership["owner"]


        return state