from backend.core.base_agent import BaseAgent


class SystemAgent(BaseAgent):

    def __init__(self, name):

        super().__init__(name)

    def collect_system_evidence(
        self,
        state
    ):

        return state