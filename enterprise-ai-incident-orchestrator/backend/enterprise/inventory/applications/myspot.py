from backend.models.application import Application


MYSPOT = Application(
    name="myspot",
    display_name="MySpot",
    description="Transit Operations Spot Management application",
    business_domain="Transit",
    connector="Application",
    url="http://myspot.internal",
    databases=["myspot-db-prod", "myspot-db-staging"],
    cloudwatch_groups=["/aws/ecs/myspot-prod", "/aws/ecs/myspot-staging"],
    environments=["production", "staging", "development"],
    owners=["Transit Operations"],
    capabilities=["Parking Transaction", "Location Services"]
)
