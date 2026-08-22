from backend.core.base_agent import BaseAgent
from backend.services.investigation_planner import investigation_planner
from backend.registry.agent_registry import register_agent


@register_agent("InvestigationPlannerAgent")
class InvestigationPlannerAgent(BaseAgent):
    """
    EAIOF Decision Agent

    Converts the triage decision into an executable
    investigation plan.
    """

    def __init__(self):
        super().__init__(name="InvestigationPlannerAgent")

    def execute(self, state):
        plan = investigation_planner.plan(
            priority=state.priority,
            recommended_business_agents=state.recommended_business_agents,
            recommended_system_agents=state.recommended_system_agents
        )

        state.execution_plan = plan
        state.phase = "Investigation Planning"
        state.status = "Planned"

        return state


investigation_planner_agent = InvestigationPlannerAgent()