from backend.core.base_agent import BaseAgent


class CollaborationAgent(BaseAgent):

    def __init__(self, name):

        super().__init__(name)

    def notify(
        self,
        state
    ):

        return state