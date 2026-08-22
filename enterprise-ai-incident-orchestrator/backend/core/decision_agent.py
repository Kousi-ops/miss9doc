from backend.core.base_agent import BaseAgent


class DecisionAgent(BaseAgent):

    def __init__(self, name):

        super().__init__(name)

    def confidence_score(
        self,
        value
    ):

        return value