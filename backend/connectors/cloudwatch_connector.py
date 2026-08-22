from backend.core.base_connector import BaseConnector


class CloudWatchConnector(BaseConnector):

    def __init__(self):
        super().__init__("CloudWatchConnector")

    def connect(self):
        self.log("Connected to CloudWatch")

    def collect(self, log_group: str):
        name = log_group.lower().replace(" ", "_")
        if "barrier" in name:
            return {
                "log_group": log_group,
                "errors": [
                    "504 Gateway Timeout",
                    "Connection Refused"
                ],
                "warning_count": 8,
                "error_count": 2
            }
        elif "payment" in name:
            return {
                "log_group": log_group,
                "errors": [],
                "warning_count": 1,
                "error_count": 0
            }
        else:
            return {
                "log_group": log_group,
                "errors": [],
                "warning_count": 0,
                "error_count": 0
            }


cloudwatch_connector = CloudWatchConnector()