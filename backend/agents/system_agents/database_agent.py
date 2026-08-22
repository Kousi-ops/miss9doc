from backend.core.system_agent import SystemAgent
from backend.connectors.database_connector import database_connector


class DatabaseAgent(SystemAgent):

    def __init__(self):
        super().__init__("DatabaseAgent")

    def execute(self, state):
        databases = state.evidence_plan.get("databases", [])
        results = {}
        for db in databases:
            res = database_connector.collect(db)
            results[db] = res
        return results


database_agent = DatabaseAgent()
