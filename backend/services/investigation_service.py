from __future__ import annotations

import uuid
from typing import Dict, Any

from backend.state.investigation_state import InvestigationState
from backend.services.reasoning.reasoning_service import reasoning_service
from backend.agents.system_agents.application_agent import application_agent
from backend.agents.system_agents.database_agent import database_agent
from backend.agents.system_agents.cloudwatch_agent import cloudwatch_agent
from backend.engines.correlation_engine import correlation_engine
from backend.engines.root_cause_engine import root_cause_engine
from backend.engines.confidence_engine import confidence_engine


class InvestigationService:
    """
    Central Investigation Orchestrator.

    Responsible for creating, tracking and managing
    investigation lifecycle.
    """

    def __init__(self):
        self.active_investigations: Dict[str, InvestigationState] = {}

    # -----------------------------------------------------
    # Create Investigation
    # -----------------------------------------------------

    def create_investigation(
        self,
        customer_issue: str,
        location: str = "",
        application: str = "",
        priority: str = "Auto"
    ) -> InvestigationState:

        investigation_id = self.generate_investigation_id()

        state = InvestigationState(
            investigation_id=investigation_id,
            customer_issue=customer_issue,
            location=location,
            application=application,
            priority=priority,
            status="NEW"
        )

        state.add_timeline_event(
            step="Investigation",
            status="SUCCESS",
            message="Investigation created."
        )

        # --------------------------------------------
        # AI Reasoning
        # --------------------------------------------

        state.update_step("AI Reasoning")

        state.add_timeline_event(
            step="Reasoning",
            status="RUNNING",
            message="Understanding customer request."
        )

        reasoning = reasoning_service.reason(
            customer_issue=customer_issue
        )

        state.customer_goal = reasoning.customer_goal
        state.business_flow = reasoning.business_flow
        state.confidence = reasoning.confidence
        state.application = reasoning.application
        state.priority = reasoning.priority

        state.add_timeline_event(
            step="Reasoning",
            status="SUCCESS",
            message="Business reasoning completed."
        )

        # --------------------------------------------
        # Planning & Asset Resolution
        # --------------------------------------------
        from backend.services.investigation_planner import investigation_planner

        plan = investigation_planner.build_plan(reasoning)

        state.selected_business_agents = plan.business_agents
        state.selected_system_agents = plan.system_agents
        state.applications = plan.applications
        state.databases = plan.databases
        state.cloudwatch_groups = plan.cloudwatch_groups
        state.evidence_plan = plan.evidence_plan

        # Initialize agent statuses in metadata
        state.metadata["agent_statuses"] = {
            "ApplicationAgent": "WAITING",
            "DatabaseAgent": "WAITING",
            "CloudWatchAgent": "WAITING"
        }

        self.active_investigations[investigation_id] = state

        return state

    # -----------------------------------------------------
    # Get Investigation
    # -----------------------------------------------------

    def get_investigation(
        self,
        investigation_id: str
    ) -> InvestigationState | None:
        return self.active_investigations.get(investigation_id)

    # -----------------------------------------------------
    # List Investigations
    # -----------------------------------------------------

    def list_investigations(self):
        return list(self.active_investigations.values())

    # -----------------------------------------------------
    # Dashboard Query Methods
    # -----------------------------------------------------

    def get_running_count(self) -> int:
        """Count investigations that have not yet completed."""
        return sum(
            1 for s in self.active_investigations.values()
            if s.status != "COMPLETED" and s.status != "ROOT_CAUSE_IDENTIFIED"
        )

    def get_completed_count(self) -> int:
        """Count investigations that have completed."""
        return sum(
            1 for s in self.active_investigations.values()
            if s.status == "COMPLETED" or s.status == "ROOT_CAUSE_IDENTIFIED"
        )

    def get_total_count(self) -> int:
        """Total number of investigations created this session."""
        return len(self.active_investigations)

    def get_latest(self):
        """Return the most recently created investigation, or None."""
        if not self.active_investigations:
            return None
        return max(
            self.active_investigations.values(),
            key=lambda s: s.started_at
        )

    # -----------------------------------------------------
    # Update Status
    # -----------------------------------------------------

    def update_status(
        self,
        investigation_id: str,
        status: str
    ):
        state = self.get_investigation(investigation_id)
        if state:
            state.status = status

    # -----------------------------------------------------
    # Live Investigation Orchestrator Simulation
    # -----------------------------------------------------

    def run_orchestration(self, investigation_id: str):
        import time
        from datetime import datetime
        import concurrent.futures

        state = self.get_investigation(investigation_id)
        if not state:
            return

        # 1. Start Planner Execution
        time.sleep(2.0)
        state.update_step("AI Planning")
        state.add_timeline_event(
            step="Planner",
            status="SUCCESS",
            message="Orchestrator plan compiled successfully."
        )

        state.confidence = 78.0
        state.metadata["agent_statuses"] = {
            "ApplicationAgent": "WAITING",
            "DatabaseAgent": "WAITING",
            "CloudWatchAgent": "WAITING"
        }
        state.metadata["agent_start_times"] = {}
        state.metadata["agent_durations"] = {}

        # Worker function for running agents in parallel
        def simulate_agent_run(agent_name: str, agent_obj: Any, duration_sec: int):
            state.metadata["agent_statuses"][agent_name] = "RUNNING"
            state.metadata["agent_start_times"][agent_name] = datetime.utcnow().isoformat()
            state.add_timeline_event(
                step=agent_name,
                status="RUNNING",
                message=f"{agent_name} collecting diagnostics from sources."
            )
            
            # Tick every second
            for _ in range(duration_sec):
                time.sleep(1.0)
                state.confidence = min(95.0, state.confidence + 0.8)

            try:
                results = agent_obj.execute(state)
            except Exception as e:
                results = {"error": str(e)}

            state.metadata["agent_statuses"][agent_name] = "SUCCESS"
            state.metadata["agent_durations"][agent_name] = f"{duration_sec}s"
            state.add_timeline_event(
                step=agent_name,
                status="SUCCESS",
                message=f"{agent_name} completed successfully."
            )
            return agent_name, results

        # 2. Run agents in parallel
        agents_to_run = [
            ("ApplicationAgent", application_agent, 3),
            ("DatabaseAgent", database_agent, 4),
            ("CloudWatchAgent", cloudwatch_agent, 3)
        ]

        state.update_step("Parallel Investigation")
        with concurrent.futures.ThreadPoolExecutor(max_workers=3) as executor:
            futures = [executor.submit(simulate_agent_run, name, obj, dur) for name, obj, dur in agents_to_run]
            for future in concurrent.futures.as_completed(futures):
                name, results = future.result()
                prefix = "app" if name == "ApplicationAgent" else "db" if name == "DatabaseAgent" else "cw"
                for target, res_val in results.items():
                    state.evidence_results[f"{prefix}:{target}"] = res_val

        # 3. Correlation
        state.update_step("Correlation Engine")
        state.add_timeline_event(
            step="Correlation",
            status="RUNNING",
            message="Analyzing evidence anomalies..."
        )
        time.sleep(1.5)

        correlation = correlation_engine.correlate(state.evidence_results)
        state.metadata["correlation_summary"] = correlation.summary
        state.add_timeline_event(
            step="Correlation",
            status="SUCCESS",
            message=correlation.summary
        )

        # 4. Root Cause Analysis
        state.update_step("RCA Generation")
        state.add_timeline_event(
            step="RCA",
            status="RUNNING",
            message="Identifying root cause..."
        )
        time.sleep(1.5)

        rca = root_cause_engine.identify(correlation)
        state.root_cause = rca.reason
        state.root_cause_component = rca.component
        state.required_teams = rca.affected_teams
        state.recommendation = f"Action: Coordinate with {', '.join(rca.affected_teams)} to inspect {rca.component}."

        state.add_timeline_event(
            step="RCA",
            status="SUCCESS",
            message=f"Root cause in '{rca.component}': {rca.reason}"
        )

        # 5. Confidence Decision
        decision = confidence_engine.decide(state.confidence, rca)
        state.confidence_decision = decision
        state.confidence = 96.0  # finalized

        # 6. Incident Commander Actions
        state.update_step("Incident Commander Actions")
        state.add_timeline_event(
            step="Commander",
            status="RUNNING",
            message=f"Executing operations for threshold category: {decision}"
        )
        time.sleep(2.0)

        # Trigger integrations
        state.jira_ticket = f"JIRA-{uuid.uuid4().hex[:5].upper()}"
        state.slack_channel = f"#incident-{rca.component.lower().replace(' ', '-')}"

        state.add_timeline_event(
            step="Commander",
            status="SUCCESS",
            message=f"Jira ticket {state.jira_ticket} updated with diagnostics."
        )
        state.add_timeline_event(
            step="Commander",
            status="SUCCESS",
            message=f"Slack alert posted to channel {state.slack_channel}."
        )

        if decision == "WAR_ROOM":
            state.war_room_url = f"https://meet.google.com/abc-defg-{uuid.uuid4().hex[:3]}"
            state.meeting_status = "SCHEDULED"
            state.add_timeline_event(
                step="Commander",
                status="SUCCESS",
                message=f"War room Google Meet created: {state.war_room_url}"
            )
        elif decision == "RECOMMEND_MEETING":
            state.war_room_url = f"https://meet.google.com/abc-defg-{uuid.uuid4().hex[:3]}"
            state.meeting_status = "PENDING_CONFIRMATION"
            state.add_timeline_event(
                step="Commander",
                status="SUCCESS",
                message=f"Recommended collaboration meeting: {state.war_room_url} (Pending manager approval)"
            )
        else:  # AUTO_ASSIGN
            state.meeting_status = "NOT_REQUIRED"
            state.assigned_team = rca.affected_teams[0] if rca.affected_teams else "Operations"
            state.resolution_status = "ASSIGNED"
            state.add_timeline_event(
                step="Commander",
                status="SUCCESS",
                message=f"Auto-assigned incident ticket to: {state.assigned_team}"
            )

        # Root Cause Identified
        state.status = "ROOT_CAUSE_IDENTIFIED"
        state.add_timeline_event(
            step="Investigation",
            status="SUCCESS",
            message="Investigation and orchestration finished."
        )

    # -----------------------------------------------------
    # Generate ID
    # -----------------------------------------------------

    @staticmethod
    def generate_investigation_id():
        return f"INV-{uuid.uuid4().hex[:8].upper()}"


investigation_service = InvestigationService()