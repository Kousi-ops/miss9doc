from dataclasses import dataclass, field
from typing import List, Dict


@dataclass
class Database:

    # ---------------------------------
    # Basic Information
    # ---------------------------------

    name: str

    database_type: str

    host: str

    port: int

    database_name: str

    credential_name: str

    environment: str

    # ---------------------------------
    # Investigation Knowledge
    # ---------------------------------

    primary_tables: List[str] = field(default_factory=list)

    related_tables: List[str] = field(default_factory=list)

    join_keys: Dict[str, str] = field(default_factory=dict)

    important_columns: Dict[str, List[str]] = field(default_factory=dict)

    # ---------------------------------
    # Investigation Queries
    # ---------------------------------

    predefined_queries: Dict[str, str] = field(default_factory=dict)

    # ---------------------------------

    description: str = ""
