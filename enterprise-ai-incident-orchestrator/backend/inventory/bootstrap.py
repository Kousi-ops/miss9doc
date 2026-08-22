from backend.inventory.models.application import Application
from backend.inventory.models.database import Database

from backend.inventory.repository.inventory_repository import (
    inventory_repository
)


def register_inventory():

    myspot_db = Database(

        name="myspot-db",

        database_type="Aurora PostgreSQL",

        host="myspot-prod.cluster.amazonaws.com",

        port=5432,

        database_name="myspot",

        credential_name="myspot-db-secret",

        environment="PRODUCTION",

        primary_tables=[

            "parking_session"

        ],

        related_tables=[

            "transaction",

            "payment",

            "barrier_event",

            "device_status"

        ],

        join_keys={

            "parking_session": "session_id",

            "payment": "session_id",

            "transaction": "transaction_id",

            "barrier_event": "session_id"

        },

        important_columns={

            "parking_session": [

                "session_id",

                "vehicle_number",

                "location_id",

                "status"

            ],

            "payment": [

                "payment_status",

                "amount",

                "gateway_reference"

            ],

            "barrier_event": [

                "barrier_status",

                "event_time"

            ]

        },

        predefined_queries={

            "parking_exit":

                "SELECT * FROM parking_session WHERE session_id=:session_id",

            "payment":

                "SELECT * FROM payment WHERE session_id=:session_id",

            "barrier":

                "SELECT * FROM barrier_event WHERE session_id=:session_id"

        },

        description="Production MySpot database."

    )

    inventory_repository.register_database(
        myspot_db
    )

    myspot = Application(


        name="myspot",

        display_name="MySpot",

        environment="PRODUCTION",

        application_url="https://myspot.internal",

        health_url="https://myspot.internal/health",

        authentication_type="OAuth2",

        credential_name="myspot-prod-secret",

        database="myspot-db",

        cloudwatch="myspot-cloudwatch",

        team="Parking Operations",

        business_flows=[

            "Parking Entry",

            "Parking Exit",

            "Monthly Pass"

        ],

        runbooks=[

            "Restart Payment Pool",

            "Restart Barrier Controller"

        ],

        apis=[

            "Payment API",

            "Barrier API"

        ],

        tags=[

            "Parking",

            "Production"

        ],

        description="Core parking platform."

    )

    inventory_repository.register_application(
        myspot
    )
