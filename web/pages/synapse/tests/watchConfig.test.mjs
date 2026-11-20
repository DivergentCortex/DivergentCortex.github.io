import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import * as messages from '../mockup/synapse-messages.mjs';

const page = await readFile(new URL('../mockup/Synapse Watch.dc.html', import.meta.url), 'utf8');
const script = page.match(/<script type="text\/x-dc" data-dc-script[^>]*>([\s\S]*?)<\/script>/)[1];
const names = ['projects', 'agents', 'tasks', 'messages', 'strings', 'help.config'];
const config = Object.fromEntries(await Promise.all(names.map(async name => [name, JSON.parse(await readFile(new URL(`../config/${name}.json`, import.meta.url), 'utf8'))])));

globalThis.localStorage = { getItem: () => null, setItem: () => {} };
globalThis.location = { search: '', href: 'https://example.test/web/pages/synapse/mockup/Synapse%20Watch.dc.html' };
globalThis.window = {};
class DCLogic {
  constructor(props) { this.props = props || {}; }
  setState(update) { Object.assign(this.state, typeof update === 'function' ? update(this.state) : update); }
}
const React = { createRef: () => ({ current: null }) };
const { Component, applySynapseConfig } = new Function('DCLogic', 'React', `${script}\nreturn { Component, applySynapseConfig };`)(DCLogic, React);

test('watch renders before configuration is loaded', () => {
  assert.equal(new Component({}).renderVals().fleetMotionLabel, 'Pause motion');
});

test('watch works with current, missing, and incomplete fleet labels', () => {
  for (const fleet of [config.strings.fleet, undefined, { pause_motion: 'Pause motion' }]) {
    applySynapseConfig({ ...config, strings: { ...config.strings, fleet } }, messages);
    const page = new Component({});
    assert.equal(page.renderVals().fleetMotionLabel, 'Pause motion');
    page.renderVals().toggleFleetMotion();
    assert.equal(page.renderVals().fleetMotionLabel, 'Resume motion');
    assert.ok(page.renderVals().agentGroups.length > 0);
  }
});
