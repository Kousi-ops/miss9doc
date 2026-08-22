from backend.core.system_agent import SystemAgent
from backend.connectors.cloudwatch_connector import cloudwatch_connector


class CloudWatchAgent(SystemAgent):

    def __init__(self):
        super().__init__("CloudWatchAgent")

    def execute(self, state):
        logs = state.evidence_plan.get("cloudwatch", [])
        results = {}
        for cw in logs:
            res = cloudwatch_connector.collect(cw)
            results[cw] = res
        return results


cloudwatch_agent = CloudWatchAgent()
