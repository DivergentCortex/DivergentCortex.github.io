// Pack the demo thread (captures/demo/messages.json) into the exact route file the Synapse page loads:
// web/pages/synapse/config/data/post_api/thread.json. The real file is the layout: route, capture, and under views
// messages, read-state, operator-read-state, topics and transcript, each with query, response, captures and,
// where the real one has it, all_projects. Message rows are taken as they are; envelopes take the demo values,
// and any envelope field the real response has that the demo lacks keeps the real value's type with the demo default.
// Usage: node build-thread.mjs <real thread.json> <demo messages.json> <output thread.json>
import { readFileSync, writeFileSync } from 'node:fs'

const [realPath, demoPath, outPath] = process.argv.slice(2)
const real = JSON.parse(readFileSync(realPath, 'utf8'))
const demo = JSON.parse(readFileSync(demoPath, 'utf8'))
const projects = Object.keys(demo.messages_by_project)
const [home, ...others] = projects
const SERVICE_VERSION = demo.messages?.service_version ?? real.views.messages.response.service_version

// Envelope fields the real response carries that the demo slice does not (view_version, service_version).
function envelope(realResponse, demoResponse) {
  const out = { ...demoResponse }
  for (const key of Object.keys(realResponse)) if (!(key in out)) out[key] = key === 'service_version' ? SERVICE_VERSION : realResponse[key]
  return out
}

// The demo read_state slice already holds both responses whole: `agents` is the read-state response and
// `operator` the operator-read-state response. Only a missing service_version is filled.
function readState(project) {
  const state = demo.read_state_by_project[project]
  return {
    agent: envelope(real.views['read-state'].response, { ...state.agents, service_version: state.agents.service_version ?? SERVICE_VERSION }),
    operator: envelope(real.views['operator-read-state'].response, { ...state.operator, service_version: state.operator.service_version ?? SERVICE_VERSION }),
  }
}

function view(name, responseFor) {
  const realView = real.views[name]
  const query = project => ({ ...realView.query, project_path: project })
  const out = {
    query: query(home),
    response: responseFor(home),
    captures: others.map(project => ({ project_path: project, query: query(project), response: responseFor(project) })),
  }
  return out
}

const realMsg = real.views.messages.response
const views = {
  messages: {
    ...view('messages', p => envelope(realMsg, demo.messages_by_project[p])),
    all_projects: { query: real.views.messages.all_projects.query, response: envelope(realMsg, demo.messages_all) },
  },
  'read-state': view('read-state', p => readState(p).agent),
  'operator-read-state': view('operator-read-state', p => readState(p).operator),
  topics: {
    ...view('topics', p => envelope(real.views.topics.response, demo.topics_by_project[p])),
    all_projects: { query: real.views.topics.all_projects.query, response: envelope(real.views.topics.response, demo.topics) },
  },
  transcript: view('transcript', p => envelope(real.views.transcript.response, demo.transcript_by_project[p])),
}

const result = { route: real.route, capture: { run: demo.capture?.run ?? real.capture.run, api: real.capture.api }, views }
writeFileSync(outPath, JSON.stringify(result))
const count = v => v.response?.items?.length ?? v.response?.topics?.length ?? '-'
console.log(`wrote ${outPath} ${(JSON.stringify(result).length / 1e6).toFixed(2)}MB; home project ${home}; captures ${others.length}`)
for (const [name, v] of Object.entries(views)) console.log(`  ${name}: home ${count(v)}, captures ${v.captures.map(count).join('/')}${v.all_projects ? `, all_projects ${count(v.all_projects)}` : ''}`)
