import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { selectCapture } from '../src/data/capture.ts'

const registry = JSON.parse(await readFile(new URL('../../../../config/paths.json', import.meta.url), 'utf8')) as {
  pages: { palimpsest: { data: Record<string, string>; captures: Record<string, string[]> } }
}
const { data, captures } = registry.pages.palimpsest

test('configured board captures select unchanged responses', async () => {
  for (const [route, [group, ...keys]] of Object.entries(captures)) {
    assert.ok(data[group], `${route}: missing data path for ${group}`)
    const document = JSON.parse(await readFile(new URL(`../../../../${data[group]}`, import.meta.url), 'utf8')) as unknown
    let expected = document
    for (const key of keys) {
      assert.ok(expected && typeof expected === 'object' && key in expected, `${route}: missing ${key}`)
      expected = (expected as Record<string, unknown>)[key]
    }
    assert.strictEqual(selectCapture(document, keys), expected, route)
  }
})
