import assert from 'node:assert/strict'
import test from 'node:test'
import launcher from '../config/launcher.json' with { type: 'json' }
import history from '../config/sessions.json' with { type: 'json' }
import registry from '../../linchmoot/config/projects.json' with { type: 'json' }
import walkthrough from '../config/walkthrough.json' with { type: 'json' }

const { agents, providers } = launcher
const projects = registry.views.list.response.projects

test('specialists are independent of project and provider assignments', () => {
  assert.equal(new Set(agents.map(agent => agent.name_agent)).size, agents.length)
  for (const agent of agents) {
    assert.ok(agent.name_agent && agent.brief.trim() && agent.authority_role.trim() && agent.category.trim())
    assert.ok(!('project_path' in agent || 'agent_id' in agent))
  }
})

test('tour choices and historical sessions resolve to usable launch settings', () => {
  const targets = new Set(walkthrough.map(step => step.selector))
  const project = projects.find(row => targets.has(`[data-project-choice="${row.display_name}"]`))
  assert.ok(project)
  assert.ok(agents.some(agent => targets.has(`[data-category="${agent.category}"]`) && targets.has(`[data-agent="${agent.name_agent}"]`)))
  assert.ok(providers.some(provider => targets.has(`[data-provider-choice="${provider.provider_name}"]`)))
  for (const provider of providers) {
    assert.ok(provider.models.includes(provider.agent_default_model))
    assert.ok(provider.models.includes(provider.advisor_default_model))
  }
  for (const session of history.rows) {
    assert.ok(agents.some(agent => agent.name_agent === session.name_agent))
    assert.ok(projects.some(row => row.project_path === session.project_path))
    assert.ok(providers.some(provider => provider.provider_name === session.provider))
  }
})

test('database specialists share Aggregation independently of API and security work', () => {
  const category = name => agents.find(agent => agent.name_agent === name)?.category
  assert.equal(category('backend-architect'), 'aggregation')
  assert.equal(category('database-engineer'), 'aggregation')
  assert.equal(category('api-engineer'), 'engineering')
  assert.equal(category('data-security-engineer'), 'security')
})
