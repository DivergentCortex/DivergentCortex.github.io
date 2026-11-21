
// Data loading for Synapse Watch.dc.html while its Tasks, Threads and Efficiency views are being moved to read the config
// keys directly: the config files are handed to the page as they are, and only the structures those views still read in
// the old demo shape are built here. Each view that reads the config keys removes its part of this file.

function ledgerRow(entry) {
  return [entry.type, entry.revision_seq, entry.title || entry.label, entry.author_id || entry.reviewer_id, entry.created_at, entry.summary || ''];
}

function efficiencyRow(row) {
  return { project: row.project_path, resolved: row.tasks_completed, pass: row.first_pass_tasks, rate: row.first_pass_rate_pct, tone: 'quiet', clean: '',
    unreviewed: '', entries: row.avg_review_iterations, rework: row.rework_rounds, created: '', claimed: row.avg_completion_time };
}

export function adaptConfig(files) {
  function taskOf(task, detail) {
    const row = { id: task.task_id, p: task.project_name, title: task.title, st: task.status, owner: task.owner_id, age: task.last_activity_age, prio: task.priority, desc: task.description,
      lane: task.lane, needsOp: task.needs_operator, attempts: task.review_attempts, creator: task.creator_id, milestone: task.milestone, rev: task.revision_seq, queue: task.queue_position,
      created: task.created_at, resolved_at: task.completed_at, artifact: task.artifact_path };
    if (detail) {
      row.ledger = detail.ledger_bundle.ledger.map(ledgerRow);
      row.status_history = detail.status_history.status_history;
    }
    return row;
  }

  function messageOf(message) {
    return { id: message.message_id, p: message.project_name, from: message.sender_id, to: '', kind: message.kind, topic: message.topic, body: message.body, time: message.created_at,
      flags: { isNew: message.operator_unread === true, resp: !!message.response_requested, sentAt: message.advisor_sent_at } };
  }

  function topicOf(topic) {
    return { project: topic.project_name, topic: topic.topic, thread_message_count: undefined, last_posted_at: topic.last_used_at };
  }

  const detailCaptures = files.tasks.detail;
  const listedIds = new Set(files.tasks.list.items.map(function (task) { return task.task_id; }));
  const taskRows = files.tasks.list.items.map(function (task) { return taskOf(task, detailCaptures[String(task.task_id)]); });
  Object.values(detailCaptures).forEach(function (detail) {
    if (!listedIds.has(detail.task.task_id)) taskRows.push(taskOf(detail.task, detail));
  });

  return Object.assign({}, files, {
    shaped: {
      tasks: { tasks: taskRows, efficiency: files.agents.performance.items.map(efficiencyRow) },
      messages: { messages: files.messages.messages.items.map(messageOf), thread_topics: files.messages.topics.topics.map(topicOf) },
    },
  });
}
