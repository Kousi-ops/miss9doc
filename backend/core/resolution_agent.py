from backend.core.base_agent import BaseAgent


class ResolutionAgent(BaseAgent):

    def __init__(self, name):

        super().__init__(name)

    def validate(
        self,
        state
    ):

        return state