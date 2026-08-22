from __future__ import annotations

import uuid
from typing import Dict

from backend.state.investigation_state import InvestigationState
# Reasoning Service
from backend.services.reasoning.reasoning_service import reasoning_service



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

        # Initialize agent statuses in metadata
        state.metadata["agent_statuses"] = {}
        for agent in state.selected_system_agents + state.selected_business_agents:
            state.metadata["agent_statuses"][agent] = "WAITING"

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

        return list(

            self.active_investigations.values()

        )

    # -----------------------------------------------------
    # Dashboard Query Methods
    # -----------------------------------------------------

    def get_running_count(self) -> int:
        """Count investigations that have not yet completed."""
        return sum(
            1 for s in self.active_investigations.values()
            if s.status != "COMPLETED"
        )

    def get_completed_count(self) -> int:
        """Count investigations that have completed."""
        return sum(
            1 for s in self.active_investigations.values()
            if s.status == "COMPLETED"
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

        state = self.get_investigation(

            investigation_id

        )

        if state:

            state.status = status

    # -----------------------------------------------------
    # Live Investigation Orchestrator Simulation
    # -----------------------------------------------------

    def run_orchestration(self, investigation_id: str):
        import time
        from datetime import datetime
        state = self.get_investigation(investigation_id)
        if not state:
            return

        # Initialize statuses & durations
        state.confidence = 72.0
        state.metadata["agent_statuses"] = {}
        state.metadata["agent_start_times"] = {}
        state.metadata["agent_durations"] = {}
        for agent in state.selected_system_agents + state.selected_business_agents:
            state.metadata["agent_statuses"][agent] = "WAITING"

        # 1. Start Planner Execution
        time.sleep(2.0)
        state.confidence = 78.0
        state.update_step("AI Planning")
        state.add_timeline_event(
            step="Planner",
            status="SUCCESS",
            message="Orchestrator plan compiled successfully."
        )

        # Helper to simulate running an agent with ticking seconds for dynamic UI duration updates
        def simulate_agent_run(agent_name: str, duration_sec: int):
            state.update_step(agent_name)
            state.metadata["agent_statuses"][agent_name] = "RUNNING"
            state.metadata["agent_start_times"][agent_name] = datetime.utcnow().isoformat()
            state.add_timeline_event(
                step=agent_name,
                status="RUNNING",
                message=f"{agent_name} running."
            )
            
            # Tick every second to let UI poll and increment counter
            for _ in range(duration_sec):
                time.sleep(1.0)
                state.confidence = min(96.0, state.confidence + 1.2)
                
            state.metadata["agent_statuses"][agent_name] = "SUCCESS"
            state.metadata["agent_durations"][agent_name] = f"{duration_sec}s"
            state.add_timeline_event(
                step=agent_name,
                status="SUCCESS",
                message=f"{agent_name} completed successfully."
            )

        # 2. Run System Agents sequentially
        for agent in state.selected_system_agents:
            simulate_agent_run(agent, 3)

        # 3. Run Business Agents sequentially
        for agent in state.selected_business_agents:
            simulate_agent_run(agent, 4)

        # 4. Correlation and RCA
        time.sleep(2.0)
        state.confidence = 94.0
        state.update_step("Correlation Engine")
        state.add_timeline_event(
            step="Correlation",
            status="SUCCESS",
            message="Alert correlation & pattern analysis complete."
        )

        time.sleep(1.5)
        state.confidence = 96.0
        state.update_step("RCA Generation")
        state.add_timeline_event(
            step="RCA",
            status="SUCCESS",
            message="RCA: Connection pool timeout in Payment DB."
        )

        # 5. Root Cause Identified
        time.sleep(1.5)
        state.update_step("Root Cause Identified")
        state.status = "ROOT_CAUSE_IDENTIFIED"
        state.add_timeline_event(
            step="RCA",
            status="SUCCESS",
            message="RCA Generated."
        )


    # -----------------------------------------------------
    # Generate ID
    # -----------------------------------------------------

    @staticmethod

    def generate_investigation_id():

        return f"INV-{uuid.uuid4().hex[:8].upper()}"


investigation_service = InvestigationService()