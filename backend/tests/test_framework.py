import sys
from pathlib import Path

project_root = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(project_root))
from backend.registry.bootstrap import register_agents
from backend.registry.agent_registry import agent_registry


def main():

    print("=" * 60)
    print("EAIOF Framework Bootstrap Test")
    print("=" * 60)

    register_agents()

    print()

    print("Registered Agents")

    print("-" * 60)

    for agent in agent_registry.list_agents():

        print(agent)

    print()

    print("SUCCESS")


def test_framework():
    main()


if __name__ == "__main__":
    main()