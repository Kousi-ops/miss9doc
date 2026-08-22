from pydantic import BaseModel


class IncidentRequest(BaseModel):

    description: str

    application: str = ""

    location: str = ""

    ticket_reference: str = ""

    source: str = "Customer"