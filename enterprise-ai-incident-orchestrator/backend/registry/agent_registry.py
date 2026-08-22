import logging
from backend.core.base_agent import BaseAgent

logger = logging.getLogger(__name__)


class StubAgent(BaseAgent):
    """Stub agent to fallback to when an agent is not yet registered/implemented."""
    def __init__(self, name: str):
        super().__init__(name=name)

    def execute(self, state):
        logger.info(f"[StubAgent] {self.name} executing on state (No-op fallback)")
        return state


class AgentRegistry:
    """
    Central registry for all EAIOF agents.
    Allows agents to be registered and retrieved by logical name or class name.
    """
    def __init__(self):
        self._agents = {}

    def register(self, name: str, agent):
        """Register an agent instance under a specific name."""
        self._agents[name] = agent
        logger.info(f"Registered agent: {name}")

    def get(self, name: str):
        """Retrieve an agent instance by name (case-insensitive fallback)."""
        agent = self._agents.get(name)
        if agent is None:
            # Try case-insensitive matching
            for key, val in self._agents.items():
                if key.lower() == name.lower():
                    return val
        if agent is None:
            # Dynamically return a StubAgent if the requested agent doesn't exist
            logger.warning(f"Agent {name} not found in registry. Returning StubAgent.")
            return StubAgent(name)
        return agent

    def list_agents(self):
        """List all registered agent names."""
        return list(self._agents.keys())



agent_registry = AgentRegistry()


def register_agent(name: str):
    """Decorator to register an agent class with the registry."""
    def decorator(cls):
        # Instantiate the agent class and register the instance
        instance = cls()
        agent_registry.register(name, instance)
        return cls
    return decorator