from backend.core.base_connector import BaseConnector


class CloudWatchConnector(BaseConnector):

    def __init__(self):

        super().__init__("CloudWatchConnector")

    def connect(self):

        self.log("Connected to CloudWatch")

    def collect(self, log_group):

        return {

            "log_group": log_group,

            "errors": [

                "Transaction timeout",

                "Barrier controller unavailable"

            ],

            "warning_count": 5,

            "error_count": 2
        }


cloudwatch_connector = CloudWatchConnector()