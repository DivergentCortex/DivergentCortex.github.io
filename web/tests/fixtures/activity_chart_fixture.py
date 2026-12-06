"""Literal preaggregated activity inputs for disposable chart consumers only."""

DISPATCH = {"rows": [
    {"agent_type": "fixture-excavator", "dispatch_count": 10, "success_count": 6, "error_count": 2,
     "outcome_known_count": 8, "success_rate_pct": 75, "runtime_sample_count": 9,
     "avg_runtime_ms": 125000, "total_runtime_ms": 1125000},
    {"agent_type": "fixture-unknown", "dispatch_count": 2, "success_count": 0, "error_count": 0,
     "outcome_known_count": 0, "success_rate_pct": None, "runtime_sample_count": 0,
     "avg_runtime_ms": None, "total_runtime_ms": None},
], "returned": 2, "available": 2, "complete": True, "offset": 0}
COMPOSITION = {"rows": [
    {"block_type": "assistant", "count": 40},
    {"block_type": "tool_use", "count": 25},
    {"block_type": "tool_result", "count": 20},
    {"block_type": "hook_fire", "count": 10},
    {"block_type": "hook_context", "count": 5},
], "returned": 5, "available": 5, "complete": True, "offset": 0, "total": 100}
HOOKS = {"rows": [{"fires": 10, "context": 5, "blocked": 0, "errors": 2}],
         "returned": 1, "available": 1, "complete": True, "offset": 0}
OUTCOMES = {"rows": [
    {"tool_status": "success", "count": 8, "rate_pct": 80},
    {"tool_status": "error", "count": 2, "rate_pct": 20},
    {"tool_status": "blocked", "count": 0, "rate_pct": 0},
], "returned": 3, "available": 3, "complete": True, "offset": 0, "total": 10}
MISSING_OUTCOMES = {"rows": [
    {"tool_status": "success", "count": None, "rate_pct": None},
    {"tool_status": "error", "count": 2, "rate_pct": 20},
    {"tool_status": "blocked", "count": 0, "rate_pct": 0},
], "returned": 3, "available": 3, "complete": False, "offset": 0, "total": None}
TOOLS = {"rows": [{"tool_name": "Read", "count": 10}, {"tool_name": "Write", "count": 5}],
         "returned": 2, "available": 2, "complete": True, "offset": 0}
TOOL_STATUS = {"rows": [
    {"tool_name": "Read", "tool_status": "success", "count": 8},
    {"tool_name": "Read", "tool_status": None, "count": 2},
], "returned": 2, "available": 2, "complete": True, "offset": 0}
HOOK_TOTALS = {"rows": [{"hook_event": "Stop", "count": 12}, {"hook_event": "PostToolUse", "count": 3}],
               "returned": 2, "available": 2, "complete": True, "offset": 0}
SUBTYPES = {"rows": [
    {"hook_event": "Stop", "event_subtype": "hook_success", "count": 10},
    {"hook_event": "Stop", "event_subtype": "hook_non_blocking_error", "count": 2},
], "returned": 2, "available": 2, "complete": True, "offset": 0}
ERROR_HOOKS = {"rows": [{"hook_event": "Stop", "event_subtype": "hook_non_blocking_error", "count": 2}],
               "returned": 1, "available": 1, "complete": True, "offset": 0}
SOURCES = {"rows": [
    {"source": "claude_code", "block_type": "assistant", "provider": "anthropic", "count": 30},
    {"source": "unmapped", "block_type": "assistant", "provider": None, "count": 10},
], "returned": 2, "available": 2, "complete": True, "offset": 0}
ACTIVITY_CHART_PAYLOADS = {
    "/api/activity/dispatch": DISPATCH,
    "/api/activity/composition": COMPOSITION,
    "/api/activity/hooks": HOOKS,
    "/api/activity/outcomes": OUTCOMES,
    "/api/activity/missing-outcomes": MISSING_OUTCOMES,
    "/api/activity/tools": TOOLS,
    "/api/activity/tool-status": TOOL_STATUS,
    "/api/activity/hook-totals": HOOK_TOTALS,
    "/api/activity/hook-subtypes": SUBTYPES,
    "/api/activity/error-hooks": ERROR_HOOKS,
    "/api/activity/blocked-tools": TOOLS,
    "/api/activity/status-tools": TOOLS,
    "/api/activity/sources": SOURCES,
}
