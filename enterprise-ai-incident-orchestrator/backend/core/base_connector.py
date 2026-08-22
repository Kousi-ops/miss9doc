from typing import Any
from backend.core.base_component import BaseComponent


class BaseConnector(BaseComponent):

    def __init__(self, name):

        super().__init__(name)

    def connect(self):

        pass

    def authenticate(self) -> bool:

        return True

    def collect(self, *args, **kwargs) -> Any:

        return None

    def disconnect(self):

        pass

    def health(self) -> bool:

        return True

    def validate(self) -> bool:

        return True