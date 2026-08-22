from fastapi import APIRouter

from backend.services.dashboard_service import dashboard_service

router = APIRouter(prefix="/api/v1/dashboard", tags=["Dashboard"])


@router.get("/stats")
def get_stats():
    """Live system stats derived from registries and investigation service."""
    return dashboard_service.get_stats()


@router.get("/health")
def get_health():
    """Per-connector health status (stub — future implementation)."""
    return dashboard_service.get_health()


@router.get("/inventory")
def get_inventory():
    """Application and playbook inventory (stub — future implementation)."""
    return dashboard_service.get_inventory()


@router.get("/activity")
def get_activity():
    """Recent activity feed (stub — future implementation)."""
    return dashboard_service.get_activity()
