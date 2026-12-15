#!/usr/bin/env bash
# index.sh - source-based entrypoint for sherrors.
#   source "path/to/sherrors/index.sh"
#   public_error NotFoundError
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/errors.sh"
