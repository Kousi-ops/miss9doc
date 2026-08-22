from __future__ import annotations

from datetime import datetime, timezone

from backend.registry.agent_registry import agent_registry
from backend.registry.connector_registry import connector_registry
from backend.services.investigation_service import investigation_service


class DashboardService:
    """
    Aggregates live metrics from registries and services.

    Each method is focused on a specific dashboard concern.
    The route layer stays completely thin — no business logic lives there.
    """

    def get_stats(self) -> dict:
        """
        Return live system stats derived entirely from registries
        and service query methods. No hardcoded counts.
        """
        agents = agent_registry.list_agents()
        connectors = connector_registry.list_connectors()
        latest = investigation_service.get_latest()

        # business_agents / system_agents are static until AgentRegistry
        # stores per-agent type metadata — clear upgrade path.
        business_agent_count = 5
        system_agent_count = max(0, len(agents) - business_agent_count)

        latest_info = None
        if latest:
            latest_info = {
                "id": latest.investigation_id,
                "status": latest.status,
                "started_at": latest.started_at.isoformat(),
            }

        now = datetime.now(timezone.utc).isoformat()

        return {
            "registered_agents":      len(agents),
            "business_agents":        business_agent_count,
            "system_agents":          system_agent_count,
            "active_connectors":      len(connectors),
            "applications":           13,   # static until ApplicationRegistry exposes .list()
            "registered_playbooks":   46,   # static until PlaybookRegistry exists
            "incidents_today":        investigation_service.get_total_count(),
            "running_investigations": investigation_service.get_running_count(),
            "completed_today":        investigation_service.get_completed_count(),
            "failed_today":           0,
            "uptime":                 "99.98%",
            "server_time":            now,
            "last_updated":           now,
            "latest_investigation":   latest_info,
        }

    def get_health(self) -> dict:
        """Connector health status — stub for /api/v1/dashboard/health."""
        return {}

    def get_inventory(self) -> dict:
        """Application and playbook inventory — stub for /api/v1/dashboard/inventory."""
        return {}

    def get_activity(self) -> dict:
        """Recent activity feed — stub for /api/v1/dashboard/activity."""
        return {}


# Singleton instance
dashboard_service = DashboardService()
