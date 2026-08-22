from backend.core.system_agent import SystemAgent
from backend.connectors.application_connector import application_connector


class ApplicationAgent(SystemAgent):

    def __init__(self):
        super().__init__("ApplicationAgent")

    def execute(self, state):
        apps = state.evidence_plan.get("applications", [])
        results = {}
        for app in apps:
            res = application_connector.collect(app)
            # res is a ConnectorResult
            results[app] = {
                "success": res.success,
                "target": res.target,
                "data": res.data
            }
        return results


application_agent = ApplicationAgent()
