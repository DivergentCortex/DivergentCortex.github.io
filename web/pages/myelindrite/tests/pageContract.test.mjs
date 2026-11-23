import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'

const page = new URL('..', import.meta.url).pathname
const read = path => JSON.parse(readFileSync(join(page, path), 'utf8'))
const CARDS = ['fleet', 'launch', 'log', 'ready', 'instructions', 'progress', 'history']

function sourceFiles(dir) {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? sourceFiles(path) : [path]
  })
}

test('every card has a complete help entry', () => {
  const { cards } = read('config/help.config.json')
  for (const id of CARDS) {
    const entry = cards[id]
    assert.ok(entry, `help entry for ${id}`)
    for (const key of ['title', 'shows', 'read', 'filters', 'formula', 'freshness']) assert.ok(entry[key], `${id}.${key}`)
    assert.ok(Array.isArray(entry.fields) && entry.fields.length > 0, `${id}.fields`)
  }
  assert.deepEqual(Object.keys(cards).sort(), [...CARDS].sort())
})

test('the example launcher response is marked example and names only configured projects', () => {
  const example = read('config/data/example/launcher.json')
  const projects = read('config/projects.json')
  assert.equal(example.status, 'example')
  for (const row of example.launcher.projects) assert.ok(row.project_slug in projects, row.project_slug)
  for (const slug of Object.keys(example.plans)) assert.ok(slug in projects, slug)
  assert.equal(example.launcher.projects_count, example.launcher.projects.length)
})

test('the advisor is never offered as a specialist', () => {
  const example = read('config/data/example/launcher.json')
  const advisor = example.launcher.fleet_advisor_key
  for (const plan of Object.values(example.plans)) {
    assert.ok(!plan.agent_choices.some(choice => choice.agent_choice === advisor))
  }
})

test('page source holds no colour literals', () => {
  for (const file of sourceFiles(join(page, 'src'))) {
    const text = readFileSync(file, 'utf8')
    assert.doesNotMatch(text, /#[0-9a-fA-F]{3,8}\b|rgba?\(/, file)
  }
})

test('every plan supplies precomputed instruction total and warning fields with valid provider defaults', () => {
  const example = read('config/data/example/launcher.json')
  for (const [name, plan] of [['advisor_plan', example.advisor_plan], ...Object.entries(example.plans)]) {
    assert.equal(typeof plan.prompt_total_size, 'string', `${name}.prompt_total_size`)
    assert.ok(plan.prompt_total_size.length > 0, `${name}.prompt_total_size non-empty`)
    assert.equal(typeof plan.prompt_warning_label, 'string', `${name}.prompt_warning_label`)
    assert.equal(typeof plan.prompt_over_warning, 'boolean', `${name}.prompt_over_warning`)
  }
  for (const p of example.launcher.providers) {
    assert.ok(p.models.includes(p.advisor_default_model), `${p.provider_name}.advisor_default_model`)
    assert.ok(p.models.includes(p.agent_default_model), `${p.provider_name}.agent_default_model`)
  }
  const instructionsSrc = readFileSync(join(page, 'src/panels/InstructionsPanel.tsx'), 'utf8')
  assert.doesNotMatch(instructionsSrc, /\.reduce\(|40960|>\s*40\b/, 'InstructionsPanel must read precomputed totals')
})

test('project rows keep the configuration keys, runs carry their display words, and load failures reach the logger', () => {
  const example = read('config/data/example/launcher.json')
  const projects = read('config/projects.json')
  for (const row of example.launcher.projects) {
    const cfg = projects[row.project_slug]
    for (const key of ['name', 'icon', 'team', 'agents']) assert.deepEqual(row[key] ?? null, cfg[key] ?? null, `${row.project_slug}.${key}`)
    assert.ok(!('project_icon_file' in row), `${row.project_slug} serves no renamed icon key`)
  }
  for (const run of Object.values(example.launch_runs).flat()) {
    for (const key of ['launch_title', 'launch_log_label', 'launch_term_label', 'launch_tone']) assert.equal(typeof run[key], 'string', key)
  }
  const runView = readFileSync(join(page, 'src/launcher/runView.ts'), 'utf8')
  assert.doesNotMatch(runView, /launch_state/, 'runView must not derive labels from launch_state')
  const index = readFileSync(join(page, 'index.html'), 'utf8')
  assert.match(index, /loadFailure\.js[\s\S]*reportLoadFailure\(asset, error\)/, 'index.html records load failures')
})
