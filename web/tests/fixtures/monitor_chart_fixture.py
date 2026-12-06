"""Literal preaggregated Monitor chart inputs, not a production data source."""

TREND = {"rows": [
    {"bucket": "2026-10-01", "provider": "anthropic", "total_tokens": 100},
    {"bucket": "2026-10-01", "provider": "openai", "total_tokens": 40},
    {"bucket": "2026-10-02", "provider": "anthropic", "total_tokens": 60},
    {"bucket": "2026-10-02", "provider": "openai", "total_tokens": 0},
    {"bucket": "2026-10-03", "provider": "anthropic", "total_tokens": None},
], "returned": 5, "available": 5, "complete": True, "offset": 0}
COST = {"rows": [
    {"exact_model": "fixture-model", "generation_cost_usd": 12.5},
    {"exact_model": "fixture-small", "generation_cost_usd": 2},
    {"exact_model": "fixture-zero", "generation_cost_usd": 0},
], "returned": 3, "available": 3, "complete": True, "offset": 0}
MODELS = {"rows": [
    {"exact_model": "fixture-model", "total_tokens": 80},
    {"exact_model": "fixture-small", "total_tokens": 20},
], "returned": 2, "available": 2, "complete": True, "offset": 0}
DAILY = {"rows": [
    {"bucket": "2026-09-01", "exact_model": "fixture-model", "total_tokens": 30},
    {"bucket": "2026-10-01", "exact_model": "fixture-model", "total_tokens": 80},
    {"bucket": "2026-10-02", "exact_model": "fixture-model", "total_tokens": 60},
], "returned": 3, "available": 3, "complete": True, "offset": 0}
HOURLY = {"rows": [
    {"bucket": "2026-10-02 08:00", "exact_model": "fixture-model", "total_tokens": 20},
    {"bucket": "2026-10-02 10:00", "exact_model": "fixture-model", "total_tokens": 40},
], "returned": 2, "available": 2, "complete": True, "offset": 0}
MONITOR_CHART_PAYLOADS = {
    "/api/usage/token-trend": TREND,
    "/api/usage/models-generation-cost": COST,
    "/api/usage/day-model-tokens": MODELS,
    "/api/usage/provider-model-tokens": MODELS,
    "/api/usage/exact-model-daily": DAILY,
    "/api/usage/exact-model-hourly": HOURLY,
}
