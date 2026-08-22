from backend.models.application import Application

NOTIFICATION_SERVICE = Application(
    name="notification_service",
    display_name="Notification Service",
    description="Multi-channel user notification service (Email, SMS, Push)",
    business_domain="Core",
    connector="Application",
    url="http://notification.internal",
    databases=["notification-db-prod"],
    cloudwatch_groups=["/aws/ecs/notification-service-prod"],
    environments=["production", "staging"],
    owners=["Communication Team"],
    capabilities=["Send Email", "Send Push Notification"]
)
