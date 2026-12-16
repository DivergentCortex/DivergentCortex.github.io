// Repack the last retired Telemetry captures as public response envelopes.
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import aliases from '../config/process-aliases.json' with { type: 'json' }

const revision = 'eb2a7405bcbed73028e44e63b095fa07c82c6b2f'
const groups = ['overview', 'cpu', 'gpu', 'thermals', 'processes', 'lab']
const sources = groups.map(group =>
  JSON.parse(execFileSync('git', ['show', `${revision}:web/pages/telemetry/config/${group}.json`], { encoding: 'utf8' })))
const knownFields = new Set([
  'runtime', 'model_provider', 'runtime_state', 'detail', 'gpu_model', 'throttle_reason',
  'bottleneck', 'unit', 'architecture', 'tensor_core_gen', 'rt_core_gen', 'vram_type',
  'server_state', 'preset', 'last_event', 'model_name', 'quant', 'tps_source', 'verdict',
  'location', 'sensor_label', 'sensor_group', 'fan_label',
])
const processNames = new Map()

function processName(name) {
  if (name === 'other processes' || name === 'Other processes') return 'Other processes'
  if (!processNames.has(name)) {
    const alias = aliases[processNames.size]
    if (!alias || processNames.has(alias) || [...processNames.values()].includes(alias)) {
      throw new Error('Provide a unique fictional name for each captured process in process-aliases.json')
    }
    processNames.set(name, alias)
  }
  return processNames.get(name)
}

function scrubRow(row, route) {
  const result = {}
  for (const [field, value] of Object.entries(row)) {
    if (field === 'process_name') {
      result[field] = processName(value)
    } else if (field === 'metric' && (route === 'history_vram_mb' || route === 'history_memory_mb')) {
      result[field] = /^(VRAM |RAM |Other processes$)/.test(value) ? value : processName(value)
    } else if (field === 'disk_label') {
      result[field] = 'System drive'
    } else if (field === 'sensor_label' && value === 'Power delivery') {
      result[field] = 'Board power'
    } else if (field === 'interface_label') {
      result[field] = 'eth0'
    } else if (field === 'pid') {
      result[field] = null
    } else if (field === 'sample_clocks' && Array.isArray(value)) {
      result[field] = value.filter(clock => /^\d{2}:\d{2}(?::\d{2})?$/.test(clock))
      if (result[field].length !== value.length) throw new Error(`Unexpected clock in ${route}`)
    } else if (field === 'values' && Array.isArray(value) && value.every(cell => cell === null || typeof cell === 'number')) {
      result[field] = value
    } else if (value === null || typeof value === 'number' || typeof value === 'boolean') {
      result[field] = value
    } else if (typeof value === 'string' && (knownFields.has(field) || field === 'metric' || field.endsWith('_state') ||
      (field.endsWith('_at') && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value)))) {
      result[field] = value
    }
  }
  if (route === 'sensors') result.sensor_id = result.sensor_label
  return result
}

function envelope(rows) {
  return { ok: true, rows, returned: rows.length, available: rows.length, offset: 0, complete: true, next_offset: null }
}

const data = {}
for (const source of sources) {
  for (const [route, capture] of Object.entries(source)) {
    if (!Array.isArray(capture?.rows)) continue
    data[route] = envelope(capture.rows.map(row => scrubRow(row, route)))
  }
}

for (const [route, capturedValue, displayValue] of [['top_cpu', 'cpu_percent', 'CPU'], ['memory_processes', 'rss_mb', 'Resident']]) {
  data[route] = envelope(data[route].rows.map(row => ({
    ...row, Cmd: row.process_name, PID: null, chartLabel: row.process_name, [displayValue]: row[capturedValue],
  })))
}
data.network_interfaces = envelope(data.network.rows.map(row => ({ ...row, operational_state: null })))
const throughput = data.history_network_mbps.rows.map(row => ({
  ...row, metric: row.metric === 'Download' ? 'received' : 'sent', unit: 'Mb/s',
}))
// The showcase inventory contains one interface. Its series also drives the aggregate.
data.history_network_aggregate = envelope(throughput)
data.history_network_interface = envelope(throughput.map(row => ({ ...row, interface_label: 'eth0' })))

writeFileSync(new URL('../config/showcase.json', import.meta.url), JSON.stringify(data, null, 2) + '\n')
