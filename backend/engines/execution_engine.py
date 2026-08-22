import copy
from dataclasses import dataclass, field
from typing import Dict, Any, List, Optional
from backend.core.base_engine import BaseEngine
from backend.registry.agent_registry import agent_registry
from backend.state.incident_state import IncidentState


@dataclass
class AgentResult:
    agent_name: str
    updated_state: IncidentState
    success: bool = True
    error_message: Optional[str] = None
    metrics: Dict[str, Any] = field(default_factory=dict)

    def merge(self, main_state: IncidentState) -> IncidentState:
        """
        Merge the results of the agent execution back into the main state.
        This updates findings, logs, and metadata resolved by the agent.
        """
        # Overwrite/merge simple fields if the agent updated them
        if self.updated_state.application:
            main_state.application = self.updated_state.application
        if self.updated_state.location:
            main_state.location = self.updated_state.location
        if self.updated_state.slack_channel:
            main_state.slack_channel = self.updated_state.slack_channel
        if self.updated_state.oncall_engineer:
            main_state.oncall_engineer = self.updated_state.oncall_engineer
        if self.updated_state.business_service:
            main_state.business_service = self.updated_state.business_service

        # Merge findings/evidence
        if self.updated_state.affected_systems:
            for sys in self.updated_state.affected_systems:
                if sys not in main_state.affected_systems:
                    main_state.affected_systems.append(sys)

        main_state.cloudwatch_findings.update(self.updated_state.cloudwatch_findings)
        main_state.db_findings.update(self.updated_state.db_findings)
        main_state.app_findings.update(self.updated_state.app_findings)
        main_state.infrastructure_findings.update(self.updated_state.infrastructure_findings)
        main_state.api_findings.update(self.updated_state.api_findings)

        # Merge timeline events
        for event in self.updated_state.timeline:
            if event not in main_state.timeline:
                main_state.timeline.append(event)

        return main_state


class ExecutionContext:
    def __init__(self, state: IncidentState):
        self.state = state

    def execute(self, agent_name: str) -> AgentResult:
        """
        Look up and execute the agent, wrapping the output in an AgentResult.
        """
        agent = agent_registry.get(agent_name)
        try:
            # Create a copy of the state to execute the agent in isolation
            state_copy = copy.copy(self.state)
            state_copy.affected_systems = list(self.state.affected_systems)
            state_copy.cloudwatch_findings = dict(self.state.cloudwatch_findings)
            state_copy.db_findings = dict(self.state.db_findings)
            state_copy.app_findings = dict(self.state.app_findings)
            state_copy.infrastructure_findings = dict(self.state.infrastructure_findings)
            state_copy.api_findings = dict(self.state.api_findings)
            state_copy.timeline = list(self.state.timeline)

            updated_state = agent.run(state_copy)
            return AgentResult(agent_name=agent_name, updated_state=updated_state, success=True)
        except Exception as e:
            return AgentResult(
                agent_name=agent_name,
                updated_state=self.state,
                success=False,
                error_message=str(e)
            )


class ExecutionEngine(BaseEngine):
    """
    Executes agents selected by the Investigation Planner.
    Uses ExecutionContext and AgentResult for a clean pipeline.
    """

    def __init__(self):
        super().__init__(name="ExecutionEngine")

    def execute(self, state: IncidentState) -> IncidentState:
        plan = state.execution_plan

        if plan is None:
            return state

        # Create ExecutionContext for this run
        context = ExecutionContext(state)

        # --------------------------
        # Business Agents
        # --------------------------
        for name in plan.business_agents:
            result = context.execute(name)
            state = result.merge(state)

        # --------------------------
        # System Agents
        # --------------------------
        for name in plan.system_agents:
            result = context.execute(name)
            state = result.merge(state)

        state.phase = "Investigation"
        state.status = "Investigation Completed"

        return state


execution_engine = ExecutionEngine()