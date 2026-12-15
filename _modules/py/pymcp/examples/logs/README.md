# Example logs

- pymcp.example_YYYYMMDD.log: standalone stdio example discovery, call outcomes, in-memory store operations, warnings and errors. Written by canonical pylogger from the undated template pymcp.example.log.
- pymcp.example_YYYYMMDD_NNN.log: canonical size-rotation segments, each at most 500 KB.

The logger manages its rotation lock sidecar and earlier-day archives. The example never writes protocol output into these logs and never writes log text to stdout. Caller-supplied text is not logged.
