import logging
from typing import List, Dict, Any
from backend.state.investigation_state import InvestigationState

logger = logging.getLogger("EAIOF.NotificationService")


class NotificationService:
    """
    Service responsible for dispatching incident RCA reports to Slack/Teams chat channels
    and emailing executive stakeholder groups. Includes mock integration hooks.
    """

    def dispatch_report_notifications(
        self,
        state: InvestigationState,
        format_type: str = "pdf"
    ) -> Dict[str, Any]:
        """
        Dispatches RCA report to chat channels and emails stakeholder groups.
        Returns notification dispatch status metadata.
        """
        rca_comp = state.root_cause_component or "System Component"
        channel = state.slack_channel or f"#incident-{rca_comp.lower().replace(' ', '-')}"
        stakeholder_teams = state.required_teams or ["Transit Operations", "Infrastructure Team"]
        recipients = [f"{t.lower().replace(' ', '.')}@enterprise.com" for t in stakeholder_teams]
        recipients.append("incident-commander@enterprise.com")

        # ---------------------------------------------------------
        # 1. MOCK CHAT CHANNEL DISPATCH (Slack / MS Teams API)
        # ---------------------------------------------------------
        chat_payload = {
            "channel": channel,
            "text": f"🚨 *RCA Report Ready*: Incident `{state.investigation_id}`",
            "attachments": [
                {
                    "title": f"Incident RCA Technical Report ({format_type.upper()})",
                    "fields": [
                        {"title": "Component", "value": rca_comp, "short": True},
                        {"title": "Priority", "value": state.priority, "short": True},
                        {"title": "Root Cause", "value": state.root_cause, "short": False},
                        {"title": "Attachment", "value": f"Incident_RCA_Report_{state.investigation_id}.{format_type}", "short": True}
                    ]
                }
            ]
        }
        
        logger.info(f"[MOCK CHAT API] Posting RCA report ({format_type.upper()}) to channel {channel}: {chat_payload}")
        print(f"💬 [MOCK SLACK DISPATCH] Report ({format_type.upper()}) successfully posted to {channel}")

        # ---------------------------------------------------------
        # 2. MOCK EMAIL NOTIFICATION DISPATCH (SMTP / SES API)
        # ---------------------------------------------------------
        email_payload = {
            "to": recipients,
            "subject": f"[INCIDENT RCA REPORT] {state.investigation_id} - {rca_comp}",
            "body": f"Dear Stakeholders,\n\nThe Root Cause Analysis for incident {state.investigation_id} has been completed.\n\nRoot Cause: {state.root_cause}\nComponent: {rca_comp}\n\nThe attached report ({format_type.upper()}) has been compiled and logged to the incident workspace.\n\nRegards,\nEnterprise Incident Orchestrator",
            "attachment_filename": f"Incident_RCA_Report_{state.investigation_id}.{format_type}"
        }

        logger.info(f"[MOCK EMAIL API] Sending executive email to {recipients}: {email_payload}")
        print(f"📧 [MOCK EMAIL DISPATCH] Executive RCA email sent to {', '.join(recipients)}")

        # ---------------------------------------------------------
        # 3. RECORD TIMELINE AUDIT & METADATA
        # ---------------------------------------------------------
        state.add_timeline_event(
            step="Chat Integration",
            status="SUCCESS",
            message=f"💬 [Mock] RCA Report ({format_type.upper()}) published to Slack channel {channel}"
        )

        state.add_timeline_event(
            step="Email Integration",
            status="SUCCESS",
            message=f"📧 [Mock] Executive RCA Email dispatched to {', '.join(stakeholder_teams)}"
        )

        dispatch_status = {
            "chat_dispatched": True,
            "chat_channel": channel,
            "email_dispatched": True,
            "email_recipients": recipients,
            "format_type": format_type,
            "dispatched_at": state.timeline[-1].get("timestamp")
        }

        state.metadata["report_distribution"] = dispatch_status
        return dispatch_status


notification_service = NotificationService()
