from typing import Dict, Any, List


class CorrelationResult:
    def __init__(self):
        self.anomalies: List[Dict[str, Any]] = []
        self.primary_fault_source: str = ""
        self.primary_fault_type: str = ""
        self.supporting_evidence: List[str] = []
        self.summary: str = ""


class CorrelationEngine:
    def correlate(self, evidence_results: Dict[str, Any]) -> CorrelationResult:
        result = CorrelationResult()

        # Step 1: Detect anomalies in applications
        for source_key, data in evidence_results.items():
            if source_key.startswith("app:"):
                app_name = source_key.split(":", 1)[1]
                # If health data or success field is unhealthy
                health = data.get("data", {}).get("health", "Healthy")
                status_code = data.get("data", {}).get("status_code", 200)
                if health != "Healthy" or status_code != 200:
                    result.anomalies.append({
                        "source": "Application",
                        "name": app_name,
                        "details": f"Health: {health}, Status: {status_code}"
                    })
                    if not result.primary_fault_source:
                        result.primary_fault_source = app_name
                        result.primary_fault_type = "Application API"

            # Step 2: Detect anomalies in databases (all online in our mock database but let's check anyway)
            elif source_key.startswith("db:"):
                db_name = source_key.split(":", 1)[1]
                status = data.get("status", "ONLINE")
                if status != "ONLINE":
                    result.anomalies.append({
                        "source": "Database",
                        "name": db_name,
                        "details": f"Status: {status}"
                    })

            # Step 3: Detect anomalies in CloudWatch logs
            elif source_key.startswith("cw:"):
                group_name = source_key.split(":", 1)[1]
                errors = data.get("errors", [])
                error_count = data.get("error_count", 0)
                if error_count > 0 or len(errors) > 0:
                    result.anomalies.append({
                        "source": "CloudWatch Logs",
                        "name": group_name,
                        "details": f"Found {error_count} errors: {', '.join(errors)}"
                    })
                    result.supporting_evidence.extend([f"Log error: {err}" for err in errors])

        # Step 4: Build correlation summary
        if result.primary_fault_source:
            anom_desc = [f"{a['source']} '{a['name']}' ({a['details']})" for a in result.anomalies]
            result.summary = (
                f"Correlated API failure on '{result.primary_fault_source}' "
                f"with concurrent anomalies: {'; '.join(anom_desc)}"
            )
        else:
            result.summary = "No system-wide anomalies or failures correlated."

        return result


correlation_engine = CorrelationEngine()
