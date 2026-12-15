"""Fresh-process import and unconfigured classification probe."""
import sys

from pypaths import add_module_path

add_module_path()

from pyerrors import ErrorCode, InvalidParameterError, classify_error, public_error

assert classify_error(InvalidParameterError()).code is ErrorCode.INVALID_PARAMETER
assert public_error(RuntimeError("private-canary-value")) == {"error": {
    "code": "internal_error", "message": "Operation failed; check the service log."}}
assert not {"pylogger", "pysecrets", "sqlite3", "httpx", "fastapi"}.intersection(sys.modules)
print("Fresh classification: no logger, vault, database driver or framework loaded.")
