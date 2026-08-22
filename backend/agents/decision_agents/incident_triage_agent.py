from backend.core.base_agent import BaseAgent
from backend.services.reasoning.reasoning_service import reasoning_service
from backend.registry.agent_registry import register_agent


@register_agent("IncidentTriageAgent")
class IncidentTriageAgent(BaseAgent):
    """
    Enterprise AI Operations Framework

    First Decision Agent.

    Responsibilities
    ----------------
    1. Receive IncidentState
    2. Invoke Reasoning Engine
    3. Update IncidentState
    4. Return updated IncidentState
    """

    def __init__(self):
        super().__init__(name="IncidentTriageAgent")

    def execute(self, state):

        decision = reasoning_service.execute(

            description=state.description,

            application=state.application,

            location=state.location

        )

        # ----------------------------
        # Decision Model
        # ----------------------------

        state.incident_summary = \
            decision.incident_summary

        state.customer_goal = \
            decision.customer_goal

        state.expected_outcome = \
            decision.expected_outcome

        state.actual_outcome = \
            decision.actual_outcome

        state.business_impact = \
            decision.business_impact

        state.priority = \
            decision.priority

        state.confidence = \
            decision.confidence

        state.business_domains = \
            decision.business_domains

        state.business_flows = \
            decision.business_flows

        state.recommended_business_agents = \
            decision.recommended_business_agents

        state.recommended_system_agents = \
            decision.recommended_system_agents

        state.clarification_questions = \
            decision.clarification_questions

        state.reasoning = \
            decision.reasoning

        # ----------------------------
        # Workflow
        # ----------------------------

        state.phase = "Incident Triage"

        state.status = "Triaged"

        return state


incident_triage_agent = IncidentTriageAgent()