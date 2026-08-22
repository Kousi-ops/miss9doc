from datetime import datetime
from backend.state.investigation_state import InvestigationState


class ReportingService:
    """
    Service responsible for generating stakeholder-ready Incident & RCA Reports.
    """

    def generate_report(self, state: InvestigationState) -> str:
        timestamp_str = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
        
        # Collect evidence summary
        evidence_sections = []
        for key, val in state.evidence_results.items():
            kind, name = key.split(":", 1) if ":" in key else ("system", key)
            if isinstance(val, dict):
                details = ", ".join(f"{k}: {v}" for k, v in val.items() if k != "errors")
                err_text = f"\n  Errors: {val.get('errors', [])}" if val.get("errors") else ""
                evidence_sections.append(f"- **{kind.upper()} ({name})**: {details}{err_text}")
            else:
                evidence_sections.append(f"- **{kind.upper()} ({name})**: {val}")

        evidence_formatted = "\n".join(evidence_sections) if evidence_sections else "- *No diagnostic evidence recorded.*"

        # Format timeline
        timeline_rows = []
        for evt in state.timeline:
            step = evt.get("step", "System")
            msg = evt.get("message", "")
            st = evt.get("status", "SUCCESS")
            timeline_rows.append(f"| {step} | {st} | {msg} |")
        
        timeline_table = "\n".join(timeline_rows) if timeline_rows else "| System | SUCCESS | Investigation initialized |"

        # Primary RCA details
        rca_component = state.root_cause_component or "Under Investigation"
        rca_reason = state.root_cause or "Diagnostic correlation in progress."
        teams_str = ", ".join(state.required_teams) if state.required_teams else "Operations Team"

        report_md = f"""# 🚨 Incident Root Cause Analysis (RCA) & Technical Report

**Incident ID**: `{state.investigation_id}`  
**Generated At**: `{timestamp_str}`  
**Current Status**: `{state.status}`  
**Priority Level**: `{state.priority}`  

---

## 1. Executive Incident Summary
- **Customer Reported Issue**: "{state.customer_issue}"
- **Location / Context**: {state.location or "Global / Unspecified"}
- **Identified Application**: **{state.application or "MySpot"}**
- **Business Impacted Flow**: **{state.business_flow or "Transaction Processing"}**
- **AI Intent Confidence**: **{state.confidence:.1f}%**

---

## 2. Root Cause Analysis (RCA)
- **Primary Fault Component**: `{rca_component}`
- **Root Cause Description**: 
  > {rca_reason}
- **Assigned Ownership Teams**: {teams_str}
- **Correlation Summary**: {state.metadata.get("correlation_summary", "Multi-source log and diagnostic anomaly correlation applied.")}

---

## 3. Operations & Incident Commander Actions
- **Decision Category**: `{state.confidence_decision or "EVALUATING"}`
- **Jira Tracking Ticket**: `{state.jira_ticket or "Not Created"}`
- **Slack Alert Channel**: `{state.slack_channel or "Not Created"}`
- **War Room Collaboration Link**: {state.war_room_url if state.war_room_url else "N/A"}

---

## 4. Multi-Agent Diagnostic Evidence
{evidence_formatted}

---

## 5. Chronological Incident Timeline
| Step / Phase | Status | Details |
| :--- | :--- | :--- |
{timeline_table}

---
*Report generated automatically by Enterprise AI Incident Orchestrator Framework (EAIOF).*
"""
        return report_md


reporting_service = ReportingService()
