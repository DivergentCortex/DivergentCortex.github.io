import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { selectCapture, type CaptureLocation } from '../src/data/capture.ts'

const config = JSON.parse(await readFile(new URL('../config/api.json', import.meta.url), 'utf8')) as {
  captures: Record<string, CaptureLocation>
}

test('configured board captures select unchanged responses', async () => {
  for (const [route, location] of Object.entries(config.captures)) {
    const document = JSON.parse(await readFile(new URL(`../config/${location.file}`, import.meta.url), 'utf8')) as unknown
    let expected = document
    for (const key of location.keys) {
      assert.ok(expected && typeof expected === 'object' && key in expected, `${route}: missing ${key}`)
      expected = (expected as Record<string, unknown>)[key]
    }
    assert.strictEqual(selectCapture(document, location.keys), expected, route)
  }
})
