"""Named audit-directory anchors for pysecrets."""

import os

from pypaths import get_script_root, join_path

MODULE_ROOT = get_script_root(__file__)
LOG_DIR = join_path(MODULE_ROOT, "logs")
LOG_BASENAME = "pysecrets"
LOG_PATH_TEMPLATE = join_path(LOG_DIR, f"{LOG_BASENAME}.log")

# The write lock must be the same file for every process of one user, so its location
# follows the user id and never an environment variable or an import-time check: every
# process of the user, whenever it started and whatever its environment, takes the same
# file. The directory is the user's private runtime directory; when it is absent the lock
# cannot be taken and the writer refuses instead of falling back to a shared directory.
_USER_ID = os.getuid()
LOCK_DIR = f"/run/user/{_USER_ID}"
LOCK_PATH = join_path(LOCK_DIR, f"pysecrets-{_USER_ID}.lock")
