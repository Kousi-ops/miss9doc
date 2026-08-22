from datetime import datetime
from backend.state.investigation_state import InvestigationState
from backend.api.schemas.investigation_response import (
    InvestigationResponseEnvelope,
    InvestigationResponse,
    ReasoningResponse,
    ExecutionPlanResponse,
    ExecutionStep,
    InvestigationMetadata,
    TimelineEvent
)


class InvestigationMapper:
    """
    Decoupled mapper converting domain InvestigationState objects into API Response schemas.
    """

    @staticmethod
    def map_state_to_response(state: InvestigationState) -> InvestigationResponseEnvelope:
        # Determine progress based on status/timeline length
        progress = 15
        if state.status in ("COMPLETED", "ROOT_CAUSE_IDENTIFIED"):
            progress = 100
        elif len(state.timeline) >= 3:
            progress = 40

        # Construct execution steps
        execution_steps = []
        agent_statuses = state.metadata.get("agent_statuses", {})
        agent_durations = state.metadata.get("agent_durations", {})
        agent_start_times = state.metadata.get("agent_start_times", {})

        for agent in state.selected_system_agents:
            status = agent_statuses.get(agent, "WAITING")
            duration = agent_durations.get(agent, "")
            if status == "RUNNING" and agent in agent_start_times:
                try:
                    start_time = datetime.fromisoformat(agent_start_times[agent])
                    elapsed = (datetime.utcnow() - start_time).total_seconds()
                    duration = f"{int(elapsed)}s"
                except:
                    pass
            execution_steps.append(ExecutionStep(name=agent, status=status, duration=duration))

        for agent in state.selected_business_agents:
            status = agent_statuses.get(agent, "WAITING")
            duration = agent_durations.get(agent, "")
            if status == "RUNNING" and agent in agent_start_times:
                try:
                    start_time = datetime.fromisoformat(agent_start_times[agent])
                    elapsed = (datetime.utcnow() - start_time).total_seconds()
                    duration = f"{int(elapsed)}s"
                except:
                    pass
            execution_steps.append(ExecutionStep(name=agent, status=status, duration=duration))

        # Map timeline with unique IDs and elapsed durations
        timeline_events = []
        for i, event in enumerate(state.timeline):
            step_name = event.get("step", "Investigation")
            ev_status = event.get("status", "SUCCESS")

            # Derive elapsed duration from metadata if available
            ev_duration = ""
            if step_name in agent_durations and agent_durations[step_name]:
                ev_duration = agent_durations[step_name]
            elif ev_status == "RUNNING" and step_name in agent_start_times:
                try:
                    start_time = datetime.fromisoformat(agent_start_times[step_name])
                    elapsed = int((datetime.utcnow() - start_time).total_seconds())
                    ev_duration = f"{elapsed}s"
                except:
                    pass

            timeline_events.append(
                TimelineEvent(
                    id=f"EVT-{i+1:03d}",
                    timestamp=event.get("timestamp", datetime.utcnow().isoformat()),
                    phase=step_name,
                    status=ev_status,
                    message=event.get("message", ""),
                    duration=ev_duration
                )
            )

        # Build inner response
        data = InvestigationResponse(
            investigation_id=state.investigation_id,
            status=state.status,
            customer_issue=state.customer_issue,
            resolution_status=state.resolution_status,
            assigned_team=state.assigned_team,
            meeting_status=state.meeting_status,
            jira_status=state.jira_status,
            timeline=timeline_events,

            reasoning=ReasoningResponse(
                customer_goal=state.customer_goal,
                business_flow=state.business_flow,
                application=state.application,
                priority=state.priority,
                confidence=state.confidence,
                intent=state.customer_goal,
                entities={"location": state.location},
                risk_score=90.0 if state.priority == "P1" else 50.0,
                recommended_playbook="Standard Incident Response Playbook"
            ),
            execution_plan=ExecutionPlanResponse(
                estimated_duration="2 minutes",
                execution_steps=execution_steps,
                databases=state.databases,
                cloudwatch_groups=state.cloudwatch_groups,
                business_agents=state.selected_business_agents,
                system_agents=state.selected_system_agents
            ),
            metadata=InvestigationMetadata(
                progress=progress,
                current_phase=state.current_step,
                started_at=state.started_at,
                estimated_completion="2 minutes"
            ),
            evidence_results=state.evidence_results,
            required_teams=state.required_teams,
            confidence_decision=state.confidence_decision,
            root_cause_component=state.root_cause_component,
            root_cause_reason=state.root_cause,
            correlation_summary=state.metadata.get("correlation_summary", ""),
            war_room_url=state.war_room_url,
            jira_ticket=state.jira_ticket,
            slack_channel=state.slack_channel
        )

        return InvestigationResponseEnvelope(
            success=True,
            api_version="v1",
            timestamp=datetime.utcnow(),
            data=data
        )
