"""Stand-in for the MyelinDrite area endpoint (server side, not page code).

Reads config/projects.json, config/agents.json and the icon folder, applies the launcher rules
(advisor excluded from every roster, enabled agents only, roster counts, prompt parts, launch
stages) and writes the response the page renders: config/data/example/launcher.json.
Field names are the endpoint column names. The file is marked status "example" until the live
MyelinDrite area endpoint serves it.

Run: python3 build_launcher_example.py
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
PAGE = HERE.parent.parent.parent
PROJECTS = json.loads((PAGE / "config" / "projects.json").read_text())
AGENTS = json.loads((PAGE / "config" / "agents.json").read_text())
CAPTURE = json.loads((PAGE / "config" / "data" / "post_api" / "agents.json").read_text())
ICONS = {p.stem for p in (PAGE / "assets" / "icons").glob("*.png")}

WARNING_BYTES = 40960
BASELINE_BYTES = 43138
TERMINAL = "KittyWindow"
LOG_FILE = "logs/srv.launcher_20261117.log"

PROVIDERS = [
    {"provider_name": "claude", "provider_vendor": "Anthropic", "effort_supported": True, "models": ["claude-fable-5-2", "claude-opus-5-5", "claude-sonnet-5-5", "claude-haiku-5-5"], "advisor_default_model": "claude-fable-5-2", "agent_default_model": "claude-sonnet-5-5"},
    {"provider_name": "gemini", "provider_vendor": "Antigravity", "effort_supported": False, "models": ["gemini-4-argon", "gemini-3.1-pro-preview", "gemini-3.8-flash"], "advisor_default_model": "gemini-4-argon", "agent_default_model": "gemini-3.8-flash"},
    {"provider_name": "codex", "provider_vendor": "OpenAI", "effort_supported": True, "models": ["gpt-6-astra", "gpt-6.1-sol", "gpt-6.1-terra", "gpt-6-luna"], "advisor_default_model": "gpt-6-astra", "agent_default_model": "gpt-6.1-sol"},
    {"provider_name": "grok", "provider_vendor": "xAI", "effort_supported": False, "models": ["grok-4.7"], "advisor_default_model": "grok-4.7", "agent_default_model": "grok-4.7"},
    {"provider_name": "hermes", "provider_vendor": "local", "effort_supported": True, "models": ["deepseek-flash"], "advisor_default_model": "deepseek-flash", "agent_default_model": "deepseek-flash"},
    {"provider_name": "deepseek", "provider_vendor": "DeepSeek", "effort_supported": False, "models": ["deepseek-v4-pro", "deepseek-flash"], "advisor_default_model": "deepseek-v4-pro", "agent_default_model": "deepseek-flash"},
]
EFFORT_LEVELS = ["medium", "low", "high", "xhigh", "max"]
EXECUTION_MODES = ["default", "Auto", "KittyWindow", "GuakeTab", "FallbackTerminal", "WindowsTerminal", "Inline", "Detached", "Headless"]

ADVISOR = (AGENTS.get("$authority", {}).get("advisor") or ["myelindrite:synapse-advisor"])[0]
AGENT_KEYS = [k for k, a in AGENTS.items() if not k.startswith("$") and isinstance(a, dict) and a.get("enabled") is not False and k != ADVISOR]


def persona(key):
    agent = AGENTS.get(key) or {}
    return agent.get("persona") or key.split(":")[1]


def agent_key_for(persona_name):
    """The config key of the agent whose persona the seat runs."""
    if persona_name == "synapse-advisor":
        return ADVISOR
    return next((k for k in AGENT_KEYS if persona(k) == persona_name), persona_name)


MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def started(stamp_text):
    """Local start time as text, from the captured local timestamp."""
    if not stamp_text:
        return "not reported"
    return f"{MONTHS[int(stamp_text[5:7]) - 1]} {int(stamp_text[8:10])} {stamp_text[11:16]}"


def seat_row(agent):
    """One served Synapse seat as the launcher's seat row; the project is the seat's project prefix."""
    return {"seat_id": agent["agent_id"], "agent_key": agent_key_for(agent["persona"]), "agent_persona": agent["persona"],
            "provider_name": agent["seat_key"].split("-")[-1], "seat_model_provider": agent["model_provider"], "project_slug": agent["agent_id"].split("-" + agent["persona"])[0],
            "session_started_at": started(agent["first_tool_at"]), "session_state": "running" if agent["status"] == "online" else "ended",
            "seat_status": agent["activity"] if agent["status"] == "online" else "offline"}


def kb(n):
    return f"{n / 1024:.1f} KB"


def project_row(slug, cfg):
    roster = []
    for key in (cfg.get("team") or []) + (cfg.get("agents") or []):
        if key != ADVISOR and key not in roster:
            roster.append(key)
    icon = cfg.get("icon")
    append_bytes = 4000 + (sum(ord(c) * 31 for c in slug) % 12000)
    return {"project_slug": slug, "name": cfg.get("name"), "icon": icon, "team": cfg.get("team"), "agents": cfg.get("agents"),
            "project_icon_present": bool(icon) and Path(icon).stem in ICONS,
            "roster_agent_keys": roster, "roster_count": len(roster), "project_append_bytes": append_bytes}


def parts_for(append_bytes):
    rows = [("baseline", BASELINE_BYTES), ("project append", append_bytes), ("agent identity", 1210), ("launch context", 1450)]
    return [{"part_name": n, "part_bytes": b, "part_slot": i, "part_size": kb(b)} for i, (n, b) in enumerate(rows)]


def stages(count, total_size, states):
    rows = [("Identity enrolled with Synapse", f"{count} agent" + ("" if count == 1 else "s")),
            ("Instructions composed", total_size), ("Terminal opened", TERMINAL), ("Provider started", ""), ("On the Synapse fleet", "live")]
    return [{"stage_name": n, "stage_value": v, "stage_state": s} for (n, v), s in zip(rows, states)]


def plan_for(row):
    parts = parts_for(row["project_append_bytes"])
    total = sum(p["part_bytes"] for p in parts)
    ordered = []
    for key in row["roster_agent_keys"] + AGENT_KEYS:
        if key not in ordered:
            ordered.append(key)
    choices = []
    if row["roster_count"]:
        choices.append({"agent_choice": "roster", "agent_choice_kind": "roster", "agent_choice_meta_count": row["roster_count"], "launch_agent_count": row["roster_count"]})
    choices += [{"agent_choice": k, "agent_choice_kind": "agent", "launch_agent_count": 1} for k in ordered]
    for c in choices:
        c["launch_stages"] = stages(c["launch_agent_count"], kb(total), ["pending"] * 5)
    return {"agent_choices": choices, "agent_choices_count": len(choices), "project_roster_count": row["roster_count"],
            "prompt_parts": parts, "prompt_total_bytes": total, "prompt_total_size": kb(total),
            "prompt_share_label": ", ".join(f"{p['part_name']} {p['part_size']}" for p in parts),
            "prompt_warning_bytes": WARNING_BYTES, "prompt_warning_label": "40 KB", "prompt_over_warning": total > WARNING_BYTES, "launch_terminal_mode": TERMINAL}


def stamp(tick):
    ms = (8 * 3600 + 14 * 60 + 2) * 1000 + 100 + tick * 230
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d}.{ms % 1000:03d}"


def replay(kind, project, provider, model, agent_key, total_bytes, total_size):
    seat = f"{persona(agent_key)}-i42-{provider}"
    over = total_bytes > WARNING_BYTES
    groups = [
        [("Info", f"Invoke-MyelinDrite invoked (project='{project}', agent='{agent_key}', provider='{provider}', model='{model}')"),
         ("Info", f"Direct -Project launch starting (project='{project}', provider='{provider}')"),
         ("Success", f"Identity enrolled with Synapse (seat={seat}, reservation=live)")],
        [("Verbose", f"Composing prompt: baseline prompts/core_baseline.md, append prompts/appends/{project}_sysPrompt_appends.md"),
         ("Warning" if over else "Info", f"Composed prompt is {total_bytes:,} bytes" + ("; above the 40,960-byte warning line; continuing" if over else ""))],
        [("Info", f"Execution mode {TERMINAL} (LinuxTerminal=Kitty)"), ("Success", f"Terminal window opened for {seat}")],
        [("Success", f"Provider {provider} started for {seat}")],
        [("Info", "Start-AgentSession returned Success=True"), ("Success", f"Direct -Project launch completed (slug={project}, launched=1)")],
    ]
    log, tick, out = [], 0, []

    display = {
        "running": {"launch_log_label": "following", "launch_term_label": "launching", "launch_tone": "warning",
                    "launch_title": "Launching the fleet advisor" if kind == "advisor" else "Launching"},
        "complete": {"launch_log_label": "complete", "launch_term_label": "on the fleet", "launch_tone": "ok", "launch_title": "Launch complete"},
    }

    def emit(stage, state):
        states = ["done" if state == "complete" or stage > i else "active" if stage == i else "pending" for i in range(5)]
        rows = [dict(r, stage_value=provider) if r["stage_name"] == "Provider started" else r for r in stages(1, total_size, states)]
        out.append({"launch_kind": kind, "launch_project_slug": project, "launch_provider_name": provider, "launch_state": state, **display[state],
                    "launch_has_error": any(l["log_severity"] == "Error" for l in log), "stages": rows,
                    "log_file": LOG_FILE, "log_lines": [dict(l) for l in log]})

    for stage, lines in enumerate(groups):
        for sev, msg in lines:
            log.append({"log_time": stamp(tick), "log_severity": sev, "log_message": msg})
            tick += 1
        emit(stage, "running")
    emit(len(groups), "complete")
    return out


def main():
    rows = [project_row(slug, cfg) for slug, cfg in PROJECTS.items()]
    plans = {r["project_slug"]: plan_for(r) for r in rows}
    seats = [seat_row(a) for a in CAPTURE["agents"]]
    online = [s for s in seats if s["session_state"] == "running"]
    advisor_seat = next((s for s in online if s["agent_key"] == ADVISOR), None)
    home = next((r for r in rows if r["project_slug"] == "myelindrite"), rows[0])
    home_plan = plans[home["project_slug"]]
    advisor_plan = {k: home_plan[k] for k in ("prompt_parts", "prompt_total_bytes", "prompt_total_size", "prompt_warning_bytes", "prompt_warning_label", "prompt_share_label", "prompt_over_warning", "launch_terminal_mode")}
    advisor_plan.update({"agent_choice_resolved": ADVISOR, "launch_agent_count": 1, "launch_stages": stages(1, home_plan["prompt_total_size"], ["pending"] * 5)})
    result = {
        "status": "example",
        "$note": "Example response from the stand-in endpoint (build_launcher_example.py). Field names are endpoint column names. Replaced by the live MyelinDrite area endpoint.",
        "launcher": {
            "fleet_advisor_key": ADVISOR, "fleet_advisor": advisor_seat,
            "agents_online_count": len(online), "agents_online": [s for s in online if s["agent_key"] != ADVISOR],
            "projects_count": len(rows), "projects": [{k: v for k, v in r.items() if k not in ("roster_agent_keys", "project_append_bytes")} for r in rows],
            "providers_count": len(PROVIDERS), "providers": PROVIDERS, "effort_levels": EFFORT_LEVELS, "execution_modes": EXECUTION_MODES,
            "sessions": seats, "log_file_today": LOG_FILE,
        },
        "plans": plans,
        "advisor_plan": advisor_plan,
        "launch_runs": {
            "advisor": replay("advisor", "myelindrite", "claude", "claude-fable-5-2", ADVISOR, advisor_plan["prompt_total_bytes"], advisor_plan["prompt_total_size"]),
            "specialist": replay("specialist", home["project_slug"], "claude", "claude-sonnet-5-5", "myelindrite:myelind-maestro", home_plan["prompt_total_bytes"], home_plan["prompt_total_size"]),
        },
    }
    (HERE / "launcher.json").write_text(json.dumps(result, indent=1) + "\n")
    print(f"wrote launcher.json: {len(rows)} projects, {len(AGENT_KEYS)} agents")


main()
