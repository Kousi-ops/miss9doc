from backend.models.application import Application

PAYMENT_GATEWAY = Application(
    name="payment_gateway",
    display_name="Payment Gateway",
    description="Corporate Payment API Gateway Service",
    business_domain="Finance",
    connector="Application",
    url="http://payment.internal",
    databases=["payment-db-prod"],
    cloudwatch_groups=["/aws/ecs/payment-gateway-prod"],
    environments=["production", "staging"],
    owners=["Finance Team"],
    capabilities=["Process Payment", "Refund Payment"]
)
