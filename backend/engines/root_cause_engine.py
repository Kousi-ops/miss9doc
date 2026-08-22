from backend.engines.correlation_engine import CorrelationResult
from backend.services.inventory_service import inventory_service


class RootCauseResult:
    def __init__(self):
        self.component: str = "Unknown"
        self.reason: str = "Healthy operations"
        self.affected_teams: list[str] = []
        self.evidence_chain: list[str] = []


class RootCauseEngine:
    def identify(self, correlation: CorrelationResult) -> RootCauseResult:
        result = RootCauseResult()

        if correlation.primary_fault_source:
            app_name = correlation.primary_fault_source
            result.component = app_name.replace("_", " ").title()
            
            # Formulate detailed reason based on logs and fault
            if "barrier" in app_name.lower():
                result.reason = "Unable to connect to backend due to a 504 Gateway Timeout / Network Issue"
            else:
                result.reason = f"Degraded status found on component: {result.component}"
            
            # Fetch affected teams from inventory
            app = inventory_service.get_application(app_name)
            if app and app.owners:
                result.affected_teams = list(app.owners)
            else:
                result.affected_teams = ["Support Team"]

            # Capture evidence chain
            result.evidence_chain.append(f"Application health check for '{result.component}' returned UNHEALTHY status.")
            for evidence in correlation.supporting_evidence:
                result.evidence_chain.append(evidence)
        else:
            result.component = "None"
            result.reason = "All analyzed logs, databases, and services are responding normally."
            result.affected_teams = ["Operations"]
            result.evidence_chain = ["No diagnostic errors or anomalies detected."]

        return result


root_cause_engine = RootCauseEngine()
