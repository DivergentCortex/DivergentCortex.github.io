// Run: node --test foundation/frontend/tests/data/captureSource.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import {
  createCaptureReader,
  readViewFromFile,
  resolveCaptureSettings,
  routeUrl,
  type CaptureRouteFile,
  type CaptureSourceSettings,
} from '../../src/core/data/captureSource.ts'

const partial = { ok: true, rows: [{ task_id: 7, status: 'open' }], returned: 1, available: 4, complete: false, next_offset: 1 }

const tasks: CaptureRouteFile = {
  route: '/api/synapse/tasks',
  capture: { run: '20261130T210000Z', api: 'http://127.0.0.1:7781' },
  views: {
    list: {
      query: { project_path: '/p/one' },
      response: partial,
      captures: [{ query: { project_path: '/p/two' }, response: { ok: true, rows: [], returned: 0, available: 0, complete: true } }],
    },
    detail: {
      by_task_id: {
        '3714': { query: { task_id: 3714 }, response: { ok: true, task_id: 3714 } },
        '3715': { query: { task_id: 3715 }, response: { ok: true, task_id: 3715 } },
      },
    },
    counts: {
      by_status: { '/p/one': { open: { query: { project_path: '/p/one', status: 'open' }, response: { ok: true, n: 3 } } } },
    },
  },
  not_captured: { attachment: { request: '/api/synapse/tasks?view=attachment', error: 'not exported: no observed value for name' } },
}

const thread: CaptureRouteFile = {
  route: '/api/synapse/thread',
  capture: { run: '20261130T210000Z', api: null },
  views: { messages: { query: { project_path: '/p/one' }, response: { ok: true, rows: [1] }, all_projects: { query: {}, response: { ok: true, rows: [1, 2] } } } },
}

function stubFetch(files: Record<string, unknown>, apiBodies: Record<string, { status: number; body: unknown }> = {}) {
  const calls: string[] = []
  const fetcher = async (url: string) => {
    calls.push(url)
    if (url in apiBodies) return new Response(JSON.stringify(apiBodies[url].body), { status: apiBodies[url].status })
    if (url in files) return new Response(JSON.stringify(files[url]), { status: 200 })
    return new Response('missing', { status: 404 })
  }
  return { fetcher, calls }
}

const settings: CaptureSourceSettings = { source: 'json', routes: {}, json: 'data/post_api/', scenario: 'data/scenario/', api: '/api/synapse' }

test('match: the primary read, a captures entry, a keyed entry and a nested keyed entry', () => {
  const primary = readViewFromFile(tasks, 'list', { project_path: '/p/one' })
  assert.equal(primary.ok, true)
  assert.deepEqual(primary.ok && primary.response, partial)

  const other = readViewFromFile<{ complete: boolean }>(tasks, 'list', { project_path: '/p/two' })
  assert.equal(other.ok && other.response.complete, true)

  const keyed = readViewFromFile<{ task_id: number }>(tasks, 'detail', { task_id: 3715 })
  assert.equal(keyed.ok && keyed.response.task_id, 3715)

  const keyedAsText = readViewFromFile<{ task_id: number }>(tasks, 'detail', { task_id: '3714' })
  assert.equal(keyedAsText.ok && keyedAsText.response.task_id, 3714)

  const nested = readViewFromFile<{ n: number }>(tasks, 'counts', { project_path: '/p/one', status: 'open' })
  assert.equal(nested.ok && nested.response.n, 3)

  const all = readViewFromFile<{ rows: number[] }>(thread, 'messages', {})
  assert.deepEqual(all.ok && all.response.rows, [1, 2])
})

test('no match is not captured, never a lookalike answer', () => {
  const missing = [
    readViewFromFile(tasks, 'list', { project_path: '/p/three' }),
    readViewFromFile(tasks, 'list', {}),
    readViewFromFile(tasks, 'list', { project_path: '/p/one', limit: 50 }),
    readViewFromFile(tasks, 'detail', { task_id: 9999 }),
    readViewFromFile(tasks, 'counts', { project_path: '/p/one', status: 'done' }),
    readViewFromFile(tasks, 'nope', {}),
  ]
  for (const result of missing) {
    assert.equal(result.ok, false)
    assert.equal(!result.ok && result.error, 'not_captured')
  }
  const result = readViewFromFile(tasks, 'list', { project_path: '/p/three' })
  assert.match(!result.ok ? result.message : '', /^Not captured for these parameters: view=list&project_path=%2Fp%2Fthree$/)
})

test('a view listed in not_captured returns that error with its reason', () => {
  const result = readViewFromFile(tasks, 'attachment', { name: 'x' })
  assert.equal(result.ok, false)
  assert.equal(!result.ok && result.error, 'not_captured')
  assert.equal(!result.ok && result.message, 'Not captured: not exported: no observed value for name')

  const withReason = readViewFromFile({ views: {}, not_captured: { x: { reason: 'view failed in capture' } } }, 'x', {})
  assert.equal(!withReason.ok && withReason.message, 'Not captured: view failed in capture')
})

test('an exact answer wins over a not_captured listing; a per-project listing gives that project its reason', () => {
  const file: CaptureRouteFile = {
    route: '/api/synapse/sessions',
    views: { detail: { by_session_id: { '54': { query: { session_id: 54 }, response: { ok: true, session_id: 54 } } } }, conversation: { query: { project_path: '/p/one' }, response: { ok: true } } },
    not_captured: {
      detail: { error: 'not exported: no observed value for session_id' },
      'conversation./p/two': { request: '/api/synapse/advisor?view=conversation', error: 'no advisor has ever been registered for project' },
    },
  }
  const served = readViewFromFile<{ session_id: number }>(file, 'detail', { session_id: 54 })
  assert.equal(served.ok && served.response.session_id, 54)
  const unserved = readViewFromFile(file, 'detail', { session_id: 1 })
  assert.equal(!unserved.ok && unserved.message, 'Not captured: not exported: no observed value for session_id')
  const perProject = readViewFromFile(file, 'conversation', { project_path: '/p/two' })
  assert.equal(!perProject.ok && perProject.message, 'Not captured: no advisor has ever been registered for project')
})

test('a partial response is passed through untouched', () => {
  const result = readViewFromFile(tasks, 'list', { project_path: '/p/one' })
  assert.equal(result.ok && result.response, (tasks.views?.list as { response: unknown }).response)
})

test('json source: fetches the route file once, then answers every view from it, with the run stamp', async () => {
  const { fetcher, calls } = stubFetch({ 'data/post_api/tasks.json': tasks })
  const reader = createCaptureReader(settings, fetcher)
  const [a, b] = await Promise.all([
    reader.readView('tasks', 'list', { project_path: '/p/one' }),
    reader.readView('tasks', 'detail', { task_id: 3714 }),
  ])
  assert.equal(a.ok && a.source, 'json')
  assert.equal(b.ok, true)
  assert.equal(a.run, '20261130T210000Z')
  assert.equal(await reader.readRun('tasks'), '20261130T210000Z')
  assert.deepEqual(calls, ['data/post_api/tasks.json'])
})

test('loadRoute: the same cached file readView uses; the api source has no file', async () => {
  const { fetcher, calls } = stubFetch({ 'data/post_api/tasks.json': tasks })
  const reader = createCaptureReader(settings, fetcher)
  const file = await reader.loadRoute('tasks')
  assert.equal(readViewFromFile(file, 'list', { project_path: '/p/one' }).ok, true)
  await reader.readView('tasks', 'list', { project_path: '/p/one' })
  assert.deepEqual(calls, ['data/post_api/tasks.json'])
  await assert.rejects(createCaptureReader({ ...settings, source: 'api' }, fetcher).loadRoute('tasks'))
})

test('json source: a missing file is unavailable and the next read tries again', async () => {
  const files: Record<string, unknown> = {}
  const { fetcher, calls } = stubFetch(files)
  const reader = createCaptureReader(settings, fetcher)
  const first = await reader.readView('tasks', 'list', { project_path: '/p/one' })
  assert.equal(!first.ok && first.error, 'unavailable')
  files['data/post_api/tasks.json'] = tasks
  const second = await reader.readView('tasks', 'list', { project_path: '/p/one' })
  assert.equal(second.ok, true)
  assert.equal(calls.length, 2)
})

test('scenario source: a per-route override reads that route from the scenario folder', async () => {
  const scenarioTasks: CaptureRouteFile = { route: 'tasks', capture: { run: null, illustrative: true }, views: { list: { query: { project_path: '/p/one' }, response: { ok: false, error: { code: 'stalled' } } } } }
  const { fetcher, calls } = stubFetch({ 'data/scenario/tasks.json': scenarioTasks, 'data/post_api/thread.json': thread })
  const reader = createCaptureReader({ ...settings, routes: { tasks: 'scenario' } }, fetcher)
  const fromScenario = await reader.readView('tasks', 'list', { project_path: '/p/one' })
  const fromJson = await reader.readView('thread', 'messages', { project_path: '/p/one' })
  assert.equal(fromScenario.ok && fromScenario.source, 'scenario')
  assert.equal(fromScenario.run, null)
  assert.equal(fromJson.ok && fromJson.source, 'json')
  assert.deepEqual(calls, ['data/scenario/tasks.json', 'data/post_api/thread.json'])
})

test('api source: requests the route with view and parameters and returns the response as served', async () => {
  const url = '/api/synapse/tasks?view=list&project_path=%2Fp%2Fone'
  const { fetcher, calls } = stubFetch({}, { [url]: { status: 200, body: partial } })
  const reader = createCaptureReader({ ...settings, source: 'api' }, fetcher)
  const result = await reader.readView('tasks', 'list', { project_path: '/p/one' })
  assert.equal(result.ok && result.source, 'api')
  assert.deepEqual(result.ok && result.response, partial)
  assert.equal(result.run, null)
  assert.equal(await reader.readRun('tasks'), null)
  assert.deepEqual(calls, [url])
})

test('api source: a refusal carries the API error message', async () => {
  const url = '/api/synapse/tasks?view=detail&task_id=1'
  const { fetcher } = stubFetch({}, { [url]: { status: 404, body: { ok: false, error: { code: 'not_found', message: 'No task 1' } } } })
  const reader = createCaptureReader({ ...settings, source: 'api' }, fetcher)
  const result = await reader.readView('tasks', 'detail', { task_id: 1 })
  assert.equal(!result.ok && result.error, 'unavailable')
  assert.equal(!result.ok && result.message, 'No task 1')
})

test('a source with no base set is unavailable, never another source', async () => {
  const { fetcher, calls } = stubFetch({})
  const reader = createCaptureReader({ ...settings, source: 'scenario', scenario: null }, fetcher)
  const result = await reader.readView('tasks', 'list', {})
  assert.equal(!result.ok && result.error, 'unavailable')
  assert.equal(!result.ok && result.source, 'scenario')
  assert.deepEqual(calls, [])
})

test('settings: folders resolve through the page loader, the API base stays as written', () => {
  const resolved = resolveCaptureSettings(settings, path => `https://site/${path}`)
  assert.equal(routeUrl(resolved, 'tasks', 'list'), 'https://site/data/post_api/tasks.json')
  assert.equal(routeUrl({ ...resolved, source: 'scenario' }, 'tasks', 'list'), 'https://site/data/scenario/tasks.json')
  assert.equal(routeUrl({ ...resolved, source: 'api' }, 'tasks', 'list', { a: 1, b: undefined }), '/api/synapse/tasks?view=list&a=1')
})

test('real files: Synapse thread.json and the Palimpsest rate-limits scenario answer by exact parameters', async () => {
  const root = new URL('../../../../', import.meta.url)
  const read = async (path: string) => JSON.parse(await readFile(new URL(path, root), 'utf8')) as CaptureRouteFile
  const syn = await read('web/pages/synapse/config/data/post_api/thread.json')
  const primary = syn.views?.messages as { query: Record<string, string> }
  assert.equal(readViewFromFile(syn, 'messages', primary.query).ok, true)
  assert.equal(readViewFromFile(syn, 'messages', { project_path: '/not/a/project' }).ok, false)

  const cli = await read('web/pages/palimpsest/config/data/scenario/cli.json')
  assert.equal(cli.capture?.illustrative, true)
  assert.equal(readViewFromFile(cli, 'rate-limits-live', { source: 'codex' }, 'scenario').ok, true)
  assert.equal(readViewFromFile(cli, 'rate-limits-live', {}, 'scenario').ok, false)
})
