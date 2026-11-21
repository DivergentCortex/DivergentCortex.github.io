import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { capturedSlice, type SynapseCaptures, type SynapseSource } from '../src/data/slices.ts'

const views: Record<SynapseSource, readonly string[]> = {
  tasks: ['list', 'attention', 'lanes', 'filter_options', 'matrix', 'detail'],
  projects: ['list', 'settings'],
  agents: ['roster', 'readiness', 'performance', 'scoreboard', 'tokens'],
  messages: ['messages', 'transcript', 'topics', 'read_state'],
  sessions: ['list', 'active', 'summary', 'detail'],
  fleet: ['health', 'services', 'locks', 'events', 'fleet_operations', 'token_burn', 'decisions', 'telemetry', 'work_status'],
}

const captures = Object.fromEntries(await Promise.all(
  (Object.keys(views) as SynapseSource[]).map(async source => [
    source,
    JSON.parse(await readFile(new URL(`../config/${source}.json`, import.meta.url), 'utf8')),
  ]),
)) as SynapseCaptures

test('every requested slice returns the captured response unchanged', () => {
  for (const source of Object.keys(views) as SynapseSource[]) {
    for (const view of views[source]) {
      const expected = source === 'fleet' && view === 'work_status'
        ? (captures.fleet.events as Record<string, unknown>).work_status
        : captures[source][view]
      assert.strictEqual(capturedSlice(captures, source, view), expected)
    }
  }
})

test('null and keyed details retain their captured meaning', () => {
  const withNull = { ...captures, agents: { ...captures.agents, performance: null } }
  assert.equal(capturedSlice(withNull, 'agents', 'performance'), null)
  for (const source of ['tasks', 'sessions'] as const) {
    const details = captures[source].detail as Record<string, unknown>
    const id = Object.keys(details)[0]
    assert.ok(id)
    assert.strictEqual(capturedSlice(captures, source, 'detail', id), details[id])
  }
})

test('missing slices and invalid detail requests fail explicitly', () => {
  assert.throws(() => capturedSlice(captures, 'tasks', 'absent'), /Missing Synapse capture/)
  assert.throws(() => capturedSlice(captures, 'tasks', 'list', '1'), /does not accept an id/)
  assert.throws(() => capturedSlice(captures, 'tasks', 'detail', 'missing'), /Missing Synapse detail/)
})
