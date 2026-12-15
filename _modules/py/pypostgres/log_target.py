"""The pylogger target every pypostgres record is written to.

pypostgres is a library: it declares its target and never opens a file. A host that wants
these records opens it with init_log(<name>, target_name="pypostgres"); until it does, and in
any process that never does, the records are dropped instead of raising.
"""
from pylogger import declare_target

LOG_TARGET = "pypostgres"
declare_target(LOG_TARGET)
