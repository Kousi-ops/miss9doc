import pkgutil
import importlib
import logging
import backend.agents
import backend.connectors

logger = logging.getLogger(__name__)


def register_agents():
    """Discover and import all submodules under backend.agents to trigger self-registration decorators."""
    package = backend.agents
    logger.info("Starting agent registration bootstrapping...")
    
    # walk_packages scans all sub-packages recursively
    for _, module_name, is_pkg in pkgutil.walk_packages(package.__path__, package.__name__ + "."):
        if not is_pkg:
            try:
                importlib.import_module(module_name)
            except Exception as e:
                logger.error(f"Failed to load agent module {module_name}: {e}")


def register_connectors():
    """Discover and import all submodules under backend.connectors to trigger self-registration decorators."""
    package = backend.connectors
    logger.info("Starting connector registration bootstrapping...")

    # walk_packages scans all sub-packages recursively
    for _, module_name, is_pkg in pkgutil.walk_packages(package.__path__, package.__name__ + "."):
        if not is_pkg:
            try:
                importlib.import_module(module_name)
            except Exception as e:
                logger.error(f"Failed to load connector module {module_name}: {e}")

