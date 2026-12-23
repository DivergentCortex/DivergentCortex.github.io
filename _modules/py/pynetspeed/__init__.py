"""Export surface for the canonical pynetspeed module."""

from .speed import LOG_TARGET, SpeedResult, measure_speed
from .transfer import Endpoint, SpeedTestError

__all__ = [
    "LOG_TARGET",
    "Endpoint",
    "SpeedResult",
    "SpeedTestError",
    "measure_speed",
]
