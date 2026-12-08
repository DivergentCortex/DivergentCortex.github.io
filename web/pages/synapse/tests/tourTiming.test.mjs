import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { actionTiming, characterPace, isRecordedSteps, recordedAction, stepKey } from '../controls/tourTiming.ts'

const formula = { wait: 9000, pointer: 800 }
const introduction = { text: 'x'.repeat(100), changed: false }

test('a recorded step plays its recorded durations divided by speed, and anything unrecorded plays the formula', () => {
  const recorded = { typing_ms: 2000, actions: [{ wait_ms: 5000, pointer_ms: 600 }] }
  assert.deepEqual(actionTiming(recorded.actions[0], 2, formula), { wait: 2500, pointer: 300 })
  assert.equal(characterPace(recorded, introduction, 2, 6), 10)

  assert.deepEqual(actionTiming(undefined, 2, formula), formula)
  assert.equal(characterPace(undefined, introduction, 2, 6), 6)
  assert.equal(characterPace(recorded, { ...introduction, changed: true }, 2, 6), 6)
})

test('a recorded click replays at the same moment: its wait and pointer rest add back to the time it took', () => {
  assert.deepEqual(recordedAction(1000, 6000.4, 800), { wait_ms: 4200, pointer_ms: 800 })
  assert.deepEqual(recordedAction(1000, 1300, 800), { wait_ms: 0, pointer_ms: 300 })
})

test('stored data is a timing profile only when every step and action has the profile shape', () => {
  assert.equal(isRecordedSteps({ 'a|b': { typing_ms: 10, actions: [{ wait_ms: 1, pointer_ms: 2 }] } }), true)
  for (const stored of [undefined, null, [], { 'a|b': null }, { 'a|b': { actions: {} } }, { 'a|b': { actions: [{ wait_ms: '1', pointer_ms: 2 }] } }]) {
    assert.equal(isRecordedSteps(stored), false)
  }
})

test('every walkthrough step has its own timing profile key', () => {
  const walkthrough = JSON.parse(readFileSync(new URL('../config/walkthrough.json', import.meta.url), 'utf8'))
  const steps = [
    ...walkthrough.stories.flatMap(story => story.revise ? [story, story.revise.saved] : [story]),
    ...walkthrough.orientation,
    ...walkthrough.context_readings,
    ...walkthrough.identity_readings,
  ]
  const keys = steps.map(step => stepKey(step.selector, step.title))
  assert.ok(steps.every(step => step.selector && step.title))
  assert.deepEqual(keys.filter((key, index) => keys.indexOf(key) !== index), [])
})
