// Data loading for Synapse Watch.dc.html: reads the config/*.json files as they are now (captured API responses) and
// hands the page the structures its own logic reads. Every value is a renamed field of the JSON; a field the JSON does
// not carry is left empty and listed in the task receipt, never invented.

const PROVIDER_PREFIXES = [['anthropic/claude', 'claude'], ['openai/codex', 'codex'], ['google/gemini', 'gemini'], ['xai/grok', 'grok'], ['deepseek', 'deepseek']];

function providerName(full) {
  const match = PROVIDER_PREFIXES.find(function (pair) { return (full || '').startsWith(pair[0]); });
  return match ? match[1] : full || null;
}

function readToken(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function projectColor(displayName) {
  return readToken('--cortex-project-' + String(displayName).toLowerCase().replace(/\s+/g, '-')) || readToken('--cortex-project-fallback');
}

function ledgerRow(entry) {
  return [entry.type, entry.revision_seq, entry.title || entry.label, entry.author_id || entry.reviewer_id, entry.created_at, entry.summary || ''];
}

function efficiencyRow(row) {
  return { project: row.project_path, resolved: row.tasks_completed, pass: row.first_pass_tasks, rate: row.first_pass_rate_pct, tone: 'quiet', clean: '',
    unreviewed: '', entries: row.avg_review_iterations, rework: row.rework_rounds, created: '', claimed: row.avg_completion_time };
}

export function adaptConfig(files) {
  const listed = files.projects.list.projects;
  const nameOf = Object.fromEntries(listed.map(function (project) { return [project.project_path, project.display_name]; }));
  const counts = files['demo-status'];
  const details = files.agents.agent_details || {};

  function projectOf(project) {
    return { name: project.display_name, color: projectColor(project.display_name), fleet_counts: counts[project.project_path] };
  }

  function agentOf(agent) {
    const detail = details[agent.agent_id];
    return { id: agent.agent_id, p: nameOf[agent.project_path], prov: providerName(agent.model_provider), role: agent.role, st: agent.activity, age: agent.last_seen_display,
      term: null, task: '', tpm: 0, total: 0,
      task_refs: detail ? detail.tasks.items.map(function (task) { return { id: task.task_id, status: task.status }; }) : [],
      usage: detail && detail.tokens ? { total_tokens: Number(detail.tokens.assigned_total_tokens_observed_sum) } : {} };
  }

  function taskOf(task, detail) {
    const row = { id: task.task_id, p: nameOf[task.project_path], title: task.title, st: task.status, owner: task.owner_id, age: task.last_activity_age, prio: task.priority, desc: task.description,
      lane: task.lane, needsOp: task.needs_operator, attempts: task.review_attempts, creator: task.creator_id, milestone: task.milestone, rev: task.revision_seq, queue: task.queue_position,
      created: task.created_at, resolved_at: task.completed_at, artifact: task.artifact_path };
    if (detail) {
      row.ledger = detail.ledger_bundle.ledger.map(ledgerRow);
      row.status_history = detail.status_history.status_history;
    }
    return row;
  }

  function messageOf(message) {
    return { id: message.message_id, p: nameOf[message.project_path], from: message.sender_id, to: '', kind: message.kind, topic: message.topic, body: message.body, time: message.created_at,
      flags: { isNew: message.operator_unread === true, resp: !!message.response_requested, sentAt: message.advisor_sent_at } };
  }

  function topicOf(topic) {
    return { project: nameOf[topic.project_path], topic: topic.topic, thread_message_count: undefined, last_posted_at: topic.last_used_at };
  }

  const detailCaptures = files.tasks.detail;
  const listedIds = new Set(files.tasks.list.items.map(function (task) { return task.task_id; }));
  const taskRows = files.tasks.list.items.map(function (task) { return taskOf(task, detailCaptures[String(task.task_id)]); });
  Object.values(detailCaptures).forEach(function (detail) {
    if (!listedIds.has(detail.task.task_id)) taskRows.push(taskOf(detail.task, detail));
  });

  const advisor = files['legacy.popouts'].advisor;
  return {
    projects: { projects: listed.map(projectOf), fleet_totals: {} },
    agents: { agents: files.agents.roster.items.map(agentOf), advisor: '', advisor_seat: {}, attention: advisor.attention, authority: advisor.authority, commands: { skills: [], mcps: [], history: [] } },
    tasks: { tasks: taskRows, efficiency: files.agents.performance.items.map(efficiencyRow) },
    messages: { messages: files.messages.messages.items.map(messageOf), thread_topics: files.messages.topics.topics.map(topicOf) },
    strings: files['legacy.strings'],
    'help.config': files['help.config'],
  };
}
