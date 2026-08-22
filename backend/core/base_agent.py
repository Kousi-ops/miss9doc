from abc import ABC, abstractmethod

from backend.core.base_component import BaseComponent


class BaseAgent(BaseComponent, ABC):

    def __init__(self, name):

        super().__init__(name)

    @abstractmethod
    def execute(self, state):
        pass

    def run(self, state):
        self.start()
        state = self.execute(state)
        self.finish()
        return state


    def observation(self, message):

        self.log(f"OBSERVATION : {message}")

    def analysis(self, message):

        self.log(f"ANALYSIS : {message}")

    def decision(self, message):

        self.log(f"DECISION : {message}")

    def next_action(self, message):

        self.log(f"NEXT ACTION : {message}")