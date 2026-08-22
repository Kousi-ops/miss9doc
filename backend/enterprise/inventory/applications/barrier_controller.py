from backend.models.application import Application

BARRIER_CONTROLLER = Application(
    name="barrier_controller",
    display_name="Barrier Controller",
    description="Physical barrier gate automation controller API",
    business_domain="Transit",
    connector="Application",
    url="http://barrier.internal",
    databases=["barrier-db-prod"],
    cloudwatch_groups=["/aws/ecs/barrier-controller-prod"],
    environments=["production", "staging"],
    owners=["Barrier Team", "Infrastructure Team"],
    capabilities=["Open Barrier", "Close Barrier", "Get Barrier Status"]
)
