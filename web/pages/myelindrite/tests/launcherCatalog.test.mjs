import assert from 'node:assert/strict'
import test from 'node:test'
import launcher from '../config/launcher.json' with { type: 'json' }
import history from '../config/sessions.json' with { type: 'json' }
import registry from '../../synapse/config/projects.json' with { type: 'json' }
import walkthrough from '../config/walkthrough.json' with { type: 'json' }

const { agents, providers } = launcher
const projects = registry.views.list.response.projects

test('each demo project offers distinct specialists with assignments', () => {
  assert.equal(new Set(agents.map(agent => agent.agent_id)).size, agents.length)
  for (const project of projects) {
    const team = agents.filter(agent => agent.project_path === project.project_path)
    assert.ok(team.length > 1, project.display_name)
    assert.ok(team.every(agent => agent.brief.trim()))
    assert.equal(new Set(team.map(agent => agent.brief)).size, team.length)
  }
})

test('tour choices and historical sessions resolve to usable launch settings', () => {
  const targets = new Set(walkthrough.map(step => step.selector))
  const project = projects.find(row => targets.has(`[data-project-choice="${row.display_name}"]`))
  assert.ok(project)
  assert.ok(agents.some(agent => agent.project_path === project.project_path && targets.has(`[data-agent="${agent.agent_id}"]`)))
  assert.ok(providers.some(provider => targets.has(`[data-provider-choice="${provider.provider_name}"]`)))
  for (const provider of providers) {
    assert.ok(provider.models.includes(provider.agent_default_model))
    assert.ok(provider.models.includes(provider.advisor_default_model))
  }
  for (const session of history.rows) {
    assert.ok(agents.some(agent => agent.agent_id === session.agent_id && agent.project_path === session.project_path))
    assert.ok(providers.some(provider => provider.provider_name === session.provider))
  }
})
