
// Data loading for Synapse Watch.dc.html while its Threads and Efficiency views are being moved to read the config keys
// directly: the config files are handed to the page as they are, and only the structures those views still read in the
// old demo shape are built here. Each view that reads the config keys removes its part of this file.

function efficiencyRow(row) {
  return { project: row.project_path, resolved: row.tasks_completed, pass: row.first_pass_tasks, rate: row.first_pass_rate_pct, tone: 'quiet', clean: '',
    unreviewed: '', entries: row.avg_review_iterations, rework: row.rework_rounds, created: '', claimed: row.avg_completion_time };
}

export function adaptConfig(files) {
  function messageOf(message) {
    return { id: message.message_id, p: message.project_name, from: message.sender_id, to: '', kind: message.kind, topic: message.topic, body: message.body, time: message.created_at,
      flags: { isNew: message.operator_unread === true, resp: !!message.response_requested, sentAt: message.advisor_sent_at } };
  }

  function topicOf(topic) {
    return { project: topic.project_name, topic: topic.topic, thread_message_count: undefined, last_posted_at: topic.last_used_at };
  }

  return Object.assign({}, files, {
    shaped: {
      tasks: { efficiency: files.agents.performance.items.map(efficiencyRow) },
      messages: { messages: files.messages.messages.items.map(messageOf), thread_topics: files.messages.topics.topics.map(topicOf) },
    },
  });
}
