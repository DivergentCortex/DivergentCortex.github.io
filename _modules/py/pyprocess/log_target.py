"""The pylogger target the managed-process modules share, declared once."""

from pylogger import declare_target

LOG_TARGET = "pyprocess"

declare_target(LOG_TARGET)
