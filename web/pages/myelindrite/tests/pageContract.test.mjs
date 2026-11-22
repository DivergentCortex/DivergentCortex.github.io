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
