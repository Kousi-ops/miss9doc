import logging
import time
import uuid


class BaseComponent:

    def __init__(self, name: str):

        self.name = name

        self.logger = logging.getLogger(name)

        self.component_id = str(uuid.uuid4())

    def start(self):

        self._start_time = time.perf_counter()

        self.logger.info(f"{self.name} started")

    def finish(self):

        elapsed = time.perf_counter() - self._start_time

        self.logger.info(
            f"{self.name} completed in {elapsed:.3f}s"
        )

        return elapsed

    def log(self, message):

        self.logger.info(message)