import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ApiResponseError, fetchResponse } from '../../src/core/runtime/useApiRows.ts'
import { init_log, log } from '../../../../_modules/ts/tslogger/dist/index.js'

init_log('/tmp/visage-api-response-tests/logs/test.api-response.log')

test('transport preserves payload and cancellation signal', async t => {
  const payload = { rows: [{ view_column: 'unchanged' }], complete: true }
  const controller = new AbortController()
  t.mock.method(globalThis, 'fetch', async (path, options) => {
    assert.equal(path, '/resource')
    assert.equal(options.signal, controller.signal)
    return Response.json(payload)
  })
  assert.deepEqual(await fetchResponse('/resource', controller.signal), payload)
  log('API response payload and signal verified', 'success')
})

test('generic error envelope exposes code and message', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    error: { code: 'fixture_error', message: 'Fixture request failed.' },
  }, { status: 503 }))
  await assert.rejects(fetchResponse('/resource', new AbortController().signal),
    error => error instanceof ApiResponseError && error.code === 'fixture_error' &&
      error.message === 'Fixture request failed.')
  log('API envelope error verified', 'success')
})

for (const body of ['not json', '{}', '{"error":{"code":1,"message":"wrong shape"}}']) {
  test('non-envelope response retains status fallback: ' + body, async t => {
    t.mock.method(globalThis, 'fetch', async () => new Response(body, { status: 502 }))
    await assert.rejects(fetchResponse('/resource', new AbortController().signal),
      error => error instanceof ApiResponseError && error.code === undefined &&
        error.message === '/resource responded 502')
    log('API non-envelope fallback verified', 'success')
  })
}

test('aborted requests propagate without rewriting their cause', async t => {
  const abort = new DOMException('Fixture cancelled', 'AbortError')
  t.mock.method(globalThis, 'fetch', async () => { throw abort })
  await assert.rejects(fetchResponse('/resource', new AbortController().signal), error => error === abort)
  log('API cancellation verified', 'success')
})
