/* SERVER STAND-IN. Not page code, and not a pattern for page code.
   In the app this is the MyelinDrite area endpoint and its SQL views. It resolves folders through
   config/paths.json (get_path), reads projects.json and agents.json, joins the live seats from Synapse,
   and returns every count, total, state, ordering and timestamp the page shows. The page renders these
   fields by name and calculates nothing (frontend-standards: "No calculations in frontend code").
   The field names below are the contract: they are the SQL column names, character for character. */

const REGISTRY_URL = '../config/paths.json';
const PROMPT_WARNING_BYTES = 40960;
const BASELINE_BYTES = 43138;

const PROVIDERS = [
  { provider_name: 'claude', provider_vendor: 'Anthropic', effort_supported: true, models: ['claude-fable-5-2', 'claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5'], advisor_default_model: 'claude-fable-5-2', agent_default_model: 'claude-sonnet-5-5' },
  { provider_name: 'gemini', provider_vendor: 'Antigravity', effort_supported: false, models: ['gemini-4-argon', 'gemini-3.1-pro-preview', 'gemini-3.8-flash'], advisor_default_model: 'gemini-4-argon', agent_default_model: 'gemini-3.8-flash' },
  { provider_name: 'codex', provider_vendor: 'OpenAI', effort_supported: true, models: ['gpt-6-astra', 'gpt-6.1-sol', 'gpt-6.1-terra', 'gpt-6-luna'], advisor_default_model: 'gpt-6-astra', agent_default_model: 'gpt-6.1-sol' },
  { provider_name: 'grok', provider_vendor: 'xAI', effort_supported: false, models: ['grok-4.7'], advisor_default_model: 'grok-4.7', agent_default_model: 'grok-4.7' },
  { provider_name: 'hermes', provider_vendor: 'local', effort_supported: true, models: ['deepseek-flash'], advisor_default_model: 'deepseek-flash', agent_default_model: 'deepseek-flash' },
  { provider_name: 'deepseek', provider_vendor: 'DeepSeek', effort_supported: false, models: ['deepseek-v4-pro', 'deepseek-flash'], advisor_default_model: 'deepseek-v4-pro', agent_default_model: 'deepseek-flash' }
];
const EFFORT_LEVELS = ['medium', 'low', 'high', 'xhigh', 'max'];
const EXECUTION_MODES = ['default', 'Auto', 'KittyWindow', 'GuakeTab', 'FallbackTerminal', 'WindowsTerminal', 'Inline', 'Detached', 'Headless'];
const ICONS_PRESENT = ['cortex-axon', 'cortex-pg', 'cortex-toolbox', 'cortex-visage', 'github-tools', 'hermes', 'liber-aerie', 'llm-lab', 'myelindrite', 'palimpsest'];

/* Example seats (Synapse live seat list in the app). Held in memory until the page reloads. */
const seats = [
  { seat_id: '4b1d07c3-sceno', agent_key: 'cortex-toolbox:the-scenographer', provider_name: 'claude', project_slug: 'cortex-visage', session_started_at: 'Nov 17 08:14', session_state: 'running', seat_status: 'working' },
  { seat_id: '019a6e2f-horo', agent_key: 'cortex-toolbox:the-horologist', provider_name: 'codex', project_slug: 'cortex-visage', session_started_at: 'Nov 17 08:14', session_state: 'running', seat_status: 'working' },
  { seat_id: 'c7f2a91e-advisor', agent_key: 'myelindrite:synapse-advisor', provider_name: 'claude', project_slug: 'myelindrite', session_started_at: 'Nov 17 08:12', session_state: 'ended', seat_status: 'offline' },
  { seat_id: '01993f1b-maestro', agent_key: 'myelindrite:myelind-maestro', provider_name: 'codex', project_slug: 'myelindrite', session_started_at: 'Nov 16 22:05', session_state: 'ended', seat_status: 'offline' },
  { seat_id: 'e51b8a40-doctor', agent_key: 'cortex-toolbox:the-doctor', provider_name: 'claude', project_slug: 'cortex-toolbox', session_started_at: 'Nov 16 15:02', session_state: 'ended', seat_status: 'offline' }
];
let seq = 41;
let cfg = null;

async function load() {
  if (cfg) return cfg;
  const reg = await fetch(REGISTRY_URL).then(r => r.json());
  if (reg.schema_version !== 1 || !reg.paths) throw new Error('paths.json has an unsupported schema');
  const at = key => { if (!(key in reg.paths)) throw new Error('paths.json has no ' + key); return '../' + reg.paths[key]; };
  const [projects, agents] = await Promise.all([fetch(at('myelindrite.projects_config')).then(r => r.json()), fetch(at('myelindrite.agent_catalog')).then(r => r.json())]);
  const advisorKey = ((agents.$authority || {}).advisor || ['myelindrite:synapse-advisor'])[0];
  const agentRows = Object.entries(agents).filter(([k, a]) => !k.startsWith('$') && a && a.enabled !== false && k !== advisorKey)
    .map(([k, a]) => ({ agent_key: k, agent_persona: a.persona || k.split(':')[1], agent_name: a.name || k, agent_plugin: a.plugin || k.split(':')[0] }));
  const projectRows = Object.entries(projects).map(([slug, p]) => {
    const roster = (p.team || []).concat(p.agents || []).filter((a, i, all) => a !== advisorKey && all.indexOf(a) === i);
    const icon = p.icon ? p.icon.split('/').pop().replace(/\.png$/i, '') : null;
    return { project_slug: slug, project_name: p.name || slug, project_section: p.section || '', project_icon_file: icon, project_icon_present: !!icon && ICONS_PRESENT.includes(icon), roster_agent_keys: roster, roster_count: roster.length,
      /* Example size until the endpoint reads the real append file. */
      project_append_bytes: 4000 + ([...slug].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 12000) };
  });
  cfg = { advisorKey, agentRows, projectRows, logsFolder: reg.paths['myelindrite.logs'] || 'logs' };
  return cfg;
}

const persona = key => { const a = cfg.agentRows.find(r => r.agent_key === key); return a ? a.agent_persona : key.split(':')[1]; };
const seatRow = s => Object.assign({}, s, { agent_persona: persona(s.agent_key) });
const stamp = d => d.toTimeString().slice(0, 8) + '.' + String(d.getMilliseconds()).padStart(3, '0');
const logFile = () => cfg.logsFolder + '/srv.launcher_' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '.log';

export async function getLauncher() {
  await load();
  const running = seats.filter(s => s.session_state === 'running');
  const adv = running.find(s => s.agent_key === cfg.advisorKey) || null;
  return {
    fleet_advisor_key: cfg.advisorKey,
    fleet_advisor: adv ? seatRow(adv) : null,
    agents_online_count: running.length,
    agents_online: running.filter(s => s.agent_key !== cfg.advisorKey).map(seatRow),
    projects_count: cfg.projectRows.length,
    projects: cfg.projectRows,
    providers_count: PROVIDERS.length,
    providers: PROVIDERS,
    effort_levels: EFFORT_LEVELS,
    execution_modes: EXECUTION_MODES,
    sessions: seats.map(seatRow),
    log_file_today: logFile()
  };
}

function resolve(sel) {
  const project = cfg.projectRows.find(p => p.project_slug === sel.project_slug) || null;
  const choices = !project ? [] : (project.roster_count ? [{ agent_choice: 'roster', agent_choice_name: 'All project agents', agent_choice_meta_count: project.roster_count, agent_choice_kind: 'roster' }] : [])
    .concat([...new Set(project.roster_agent_keys.concat(cfg.agentRows.map(a => a.agent_key)))].map(k => ({ agent_choice: k, agent_choice_name: persona(k), agent_plugin: k.split(':')[0], agent_choice_kind: 'agent' })));
  let agent = sel.launch_mode === 'advisor' ? cfg.advisorKey : sel.agent_choice;
  if (sel.launch_mode !== 'advisor' && agent && !choices.some(c => c.agent_choice === agent)) agent = project && project.roster_count ? 'roster' : null;
  const keys = !project || !agent ? [] : agent === 'roster' ? project.roster_agent_keys : [agent];
  const isRoster = agent === 'roster' && !sel.runtime && !sel.collab && !sel.resume;
  const parts = [
    { part_name: 'baseline', part_bytes: BASELINE_BYTES, part_slot: 0 },
    { part_name: 'project append', part_bytes: project ? project.project_append_bytes : 0, part_slot: 1 },
    { part_name: 'agent identity', part_bytes: 1210, part_slot: 2 },
    { part_name: 'launch context', part_bytes: 1450, part_slot: 3 }
  ];
  const total = parts.reduce((t, p) => t + p.part_bytes, 0);
  const terminal = sel.execution_mode === 'default' || sel.execution_mode === 'Auto' ? 'KittyWindow' : sel.execution_mode;
  return { project, choices, agent, keys, isRoster, parts, total, terminal };
}

export function getLaunchPlan(sel) {
  if (!cfg) return null;
  const r = resolve(sel);
  const refusal = sel.runtime && sel.provider_name !== 'claude' ? "-Runtime is valid only with -Provider 'claude'; refusing dispatch for '" + sel.provider_name + "'" : '';
  return {
    agent_choice_resolved: r.agent,
    agent_choices: r.choices,
    agent_choices_count: r.choices.length,
    project_roster_count: r.project ? r.project.roster_count : 0,
    launch_agent_keys: r.keys,
    launch_agent_count: r.keys.length,
    launch_ready: !!(r.project && r.agent && sel.provider_name),
    refusal_reason: refusal,
    prompt_parts: r.parts,
    prompt_total_bytes: r.total,
    prompt_warning_bytes: PROMPT_WARNING_BYTES,
    prompt_over_warning: r.total > PROMPT_WARNING_BYTES,
    launch_terminal_mode: r.terminal,
    launch_stages: stageList(r, sel, -1, false)
  };
}

function stageList(r, sel, stage, done) {
  const n = r.keys.length, reused = r.isRoster ? Math.floor((n - 1) / 3) : 0;
  return [['Identity enrolled with Synapse', n + (n === 1 ? ' agent' : ' agents')], ['Instructions composed', (r.total / 1024).toFixed(1) + ' KB'], ['Terminal opened', r.terminal], ['Provider started', sel.provider_name || ''], ['On the Synapse fleet', reused ? reused + ' reused' : 'live']]
    .map(([stage_name, stage_value], i) => ({ stage_name, stage_value, stage_state: stage < 0 ? 'pending' : done || stage > i ? 'done' : stage === i ? 'active' : 'pending' }));
}

/* Simulates one launch: emits a progress record per stage, then adds the seats to the live list. */
export function startLaunch(sel, onUpdate) {
  const r = resolve(sel);
  const n = r.keys.length, reused = r.isRoster ? Math.floor((n - 1) / 3) : 0, q = "'";
  const ids = r.keys.map((k, i) => persona(k) + '-i' + (seq + i) + '-' + sel.provider_name);
  const fresh = ids.slice(0, n - reused);
  const lines = [
    [['Info', 'Invoke-MyelinDrite invoked (project=' + q + sel.project_slug + q + ', agent=' + q + (r.agent === 'roster' ? '' : r.agent) + q + ', provider=' + q + sel.provider_name + q + ', model=' + q + sel.model_id + q + ', runtime=' + !!sel.runtime + ', continue=' + !!sel.continue_session + ', monitor=' + !!sel.monitor + ')'],
     ['Info', 'Direct -Project launch starting (project=' + q + sel.project_slug + q + ', provider=' + q + sel.provider_name + q + ')'],
     ...ids.map(id => ['Success', 'Identity enrolled with Synapse (seat=' + id + ', reservation=live)'])],
    [['Verbose', 'Composing prompt: baseline prompts/core_baseline.md, append prompts/appends/' + sel.project_slug + '_sysPrompt_appends.md'],
     r.total > PROMPT_WARNING_BYTES ? ['Warning', 'Composed prompt is ' + r.total.toLocaleString('en-US') + ' bytes, above the 40,960-byte warning line; continuing'] : ['Info', 'Composed prompt is ' + r.total.toLocaleString('en-US') + ' bytes']],
    [['Info', 'Execution mode ' + r.terminal + (sel.kitty_remote ? ' with remote control' : '') + ' (LinuxTerminal=Kitty)'], ...fresh.map(id => ['Success', 'Terminal window opened for ' + id])],
    [...fresh.map(id => ['Success', 'Provider ' + sel.provider_name + ' started for ' + id + (sel.resume ? ' (resume ' + sel.resume + ')' : sel.continue_session ? ' (--continue)' : '')]), ...(reused ? [['Info', reused + ' live seat' + (reused > 1 ? 's' : '') + ' matched and reused']] : [])],
    [[r.isRoster ? 'Info' : 'Info', r.isRoster ? 'Direct -Project team launch reconciled (slug=' + sel.project_slug + ', roster=' + n + ', reused=' + reused + ', launched=' + (n - reused) + ', failed=0)' : 'Start-AgentSession returned Success=True'],
     ['Success', 'Direct -Project launch completed (slug=' + sel.project_slug + ', launched=' + n + ')']]
  ];
  const t0 = Date.now(); let tick = 0; const log = [];
  const file = logFile();
  const kind = sel.launch_mode === 'advisor' ? 'advisor' : 'specialist';
  const emit = (stage, state) => onUpdate({
    launch_kind: kind, launch_project_slug: sel.project_slug, launch_provider_name: sel.provider_name,
    launch_state: state, launch_has_error: log.some(l => l.log_severity === 'Error'),
    stages: stageList(r, sel, stage, state === 'complete'), log_file: file, log_lines: log.slice()
  });
  const push = i => lines[i].forEach(([sev, msg]) => log.push({ log_time: stamp(new Date(t0 + (tick++) * 230)), log_severity: sev, log_message: msg }));
  let stage = 0; push(0); emit(0, 'running');
  const timer = setInterval(() => {
    stage += 1;
    if (stage < lines.length) { push(stage); emit(stage, 'running'); return; }
    clearInterval(timer);
    seq += n;
    ids.forEach((id, i) => seats.unshift({ seat_id: id, agent_key: r.keys[i], provider_name: sel.provider_name, project_slug: sel.project_slug, session_started_at: 'just now', session_state: 'running', seat_status: 'working' }));
    emit(stage, 'complete');
  }, 560);
  return () => clearInterval(timer);
}
