"""Initialize the canonical logger explicitly for isolated announcement tests."""

from collections.abc import Iterator
from pathlib import Path

import pytest
from pylogger import close_log, init_log


@pytest.fixture(autouse=True)
def announce_logging(tmp_path: Path) -> Iterator[None]:
    init_log(str(tmp_path / "announce.log"))
    try:
        yield
    finally:
        close_log()
