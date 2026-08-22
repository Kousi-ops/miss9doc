import uuid
from backend.models.execution_plan import ExecutionPlan
from backend.models.reasoning_result import ReasoningResult


class InvestigationPlanner:
    """
    Investigation Planner Service.

    Converts incident triage decisions into executable agent plans.
    """

    def plan(
        self,
        priority: str,
        recommended_business_agents: list[str],
        recommended_system_agents: list[str]
    ) -> ExecutionPlan:
        """
        Generate an ExecutionPlan based on the recommended agents.
        """
        plan = ExecutionPlan()
        plan.execution_id = f"PLN-{uuid.uuid4().hex[:8].upper()}"
        plan.priority = priority

        # Business Agents
        plan.business_agents = list(recommended_business_agents)

        # System Agents
        plan.system_agents = list(recommended_system_agents)

        # Execution Order (Business agents first, then system agents)
        execution_order = []
        execution_order.extend(plan.business_agents)
        execution_order.extend(plan.system_agents)
        plan.execution_order = execution_order

        # Parallel Groups
        parallel_groups = []
        if plan.business_agents:
            parallel_groups.append(plan.business_agents)
        if plan.system_agents:
            parallel_groups.append(plan.system_agents)
        plan.parallel_groups = parallel_groups

        plan.notes = "Generated automatically by Investigation Planner."

        return plan

    def build_plan(self, reasoning: ReasoningResult) -> ExecutionPlan:
        """
        Build an ExecutionPlan from a ReasoningResult by looking up the application assets
        in the inventory_service.
        """
        # Resolve the application details from inventory_service
        from backend.services.inventory_service import inventory_service
        app_details = inventory_service.get_application(reasoning.application)

        plan = ExecutionPlan()
        plan.execution_id = f"PLN-{uuid.uuid4().hex[:8].upper()}"
        plan.investigation_type = reasoning.investigation_type
        plan.priority = reasoning.priority

        if app_details:
            plan.applications.append(app_details.name)
            plan.databases.extend(app_details.databases)
            plan.cloudwatch_groups.extend(app_details.cloudwatch_groups)
        else:
            # Fallback if application is not in inventory
            if reasoning.application:
                plan.applications.append(reasoning.application)

        # Business Agents from reasoning
        plan.business_agents = list(reasoning.business_agents)

        # System Agents from reasoning
        plan.system_agents = list(reasoning.system_agents)

        # Execution Order (System agents first, then business agents to match user's test output)
        execution_order = []
        execution_order.extend(plan.system_agents)
        execution_order.extend(plan.business_agents)
        plan.execution_order = execution_order

        # Parallel Groups
        parallel_groups = []
        if plan.business_agents:
            parallel_groups.append(plan.business_agents)
        if plan.system_agents:
            parallel_groups.append(plan.system_agents)
        plan.parallel_groups = parallel_groups

        plan.notes = "Generated automatically by Investigation Planner."

        return plan


investigation_planner = InvestigationPlanner()
