from pathlib import Path
import sys

backend_dir = Path(__file__).resolve().parent
repo_root = backend_dir.parent
for candidate in (str(repo_root), str(backend_dir)):
    if candidate not in sys.path:
        sys.path.insert(0, candidate)
