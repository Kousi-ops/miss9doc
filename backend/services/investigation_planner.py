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
        from backend.services.inventory_service import inventory_service

        plan = ExecutionPlan()
        plan.execution_id = f"PLN-{uuid.uuid4().hex[:8].upper()}"
        plan.investigation_type = reasoning.investigation_type
        plan.priority = reasoning.priority

        # Resolve applications by business flow or single application
        apps = inventory_service.get_business_flow_applications(reasoning.business_flow)
        if not apps and reasoning.application:
            app = inventory_service.get_application(reasoning.application)
            if app:
                apps = [app]

        for app in apps:
            if app.display_name not in plan.applications:
                plan.applications.append(app.display_name)
            for db in app.databases:
                if db not in plan.databases:
                    plan.databases.append(db)
            for cw in app.cloudwatch_groups:
                if cw not in plan.cloudwatch_groups:
                    plan.cloudwatch_groups.append(cw)

        # Business Agents from reasoning
        plan.business_agents = list(reasoning.business_agents)

        # System Agents from reasoning
        plan.system_agents = list(reasoning.system_agents)

        # Execution Order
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

        # Structured evidence plan mapping
        plan.evidence_plan = {
            "applications": list(plan.applications),
            "databases": list(plan.databases),
            "cloudwatch": list(plan.cloudwatch_groups)
        }

        plan.notes = "Generated automatically by Investigation Planner."

        return plan


investigation_planner = InvestigationPlanner()
