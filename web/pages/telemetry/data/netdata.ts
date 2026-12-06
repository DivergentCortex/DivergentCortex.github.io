import type { Envelope, Row, SeriesRow } from './types'
import type { TelemetryRoute } from './routes'
import { rankedProcesses, PROCESSES_PATH, type NetdataProcessResponse } from './netdataProcesses'

const BASE = '/upstream/telemetry/api'
const GPU = 'nvidia_smi.gpu0_'
const CPU_SENSOR = 'sensors.k10temp-pci-00c3_temperature'
const FAN_SENSOR = 'sensors.nct6687-isa-0a20_fan'
const NETWORK = 'net.enp5s0'
const MIB_PER_GIB = 1024
const KIB_PER_MB = 1e6 / 2 ** 10

export function chart(name: string, points = 1, options?: string): string {
  const query = new URLSearchParams({ chart: name, after: points === 1 ? '-10' : '-900', points: String(points), format: 'json' })
  if (options) query.set('options', options)
  return `${BASE}/v1/data?${query}`
}

function sum(contexts: string, points = 1, group = 'selected', dimensions?: string): string {
  const query = new URLSearchParams({
    contexts, after: points === 1 ? '-10' : '-900', points: String(points), group_by: group, aggregation: 'sum', options: 'unaligned',
  })
  if (dimensions) query.set('dimensions', dimensions)
  return `${BASE}/v2/data?${query}`
}

const ACTIVE_CPU_DIMENSIONS = 'guest_nice|guest|steal|softirq|irq|user|system|nice'
const paths = {
  cpu: sum('system.cpu', 1, 'selected', ACTIVE_CPU_DIMENSIONS),
  cores: sum('cpu.cpu', 1, 'instance', ACTIVE_CPU_DIMENSIONS),
  frequency: chart('cpu.cpufreq'),
  load: chart('system.load'),
  pressure: chart('system.cpu_some_pressure'),
  switches: chart('system.ctxt'),
  interrupts: chart('system.intr'),
  processes: chart('system.processes'),
  ram: chart('system.ram'),
  ramTotal: sum('system.ram'),
  available: chart('mem.available'),
  swap: chart('mem.swap'),
  swapTotal: sum('mem.swap'),
  swapPercent: chart('mem.swap', 1, 'percentage'),
  temperature: chart(GPU + 'temperature'),
  gpu: chart(GPU + 'gpu_utilization'),
  memoryController: chart(GPU + 'mem_utilization'),
  codec: chart(GPU + 'encoder_utilization'),
  clocks: chart(GPU + 'clocks'),
  gpuFan: chart(GPU + 'fan_speed'),
  vram: chart(GPU + 'mem_usage'),
  vramTotal: sum('nvidia_smi.memory_allocated'),
  vramPercent: chart(GPU + 'mem_usage', 1, 'percentage'),
  pcie: chart(GPU + 'pci_bandwidth', 1, 'absolute'),
  pciePercent: chart(GPU + 'pci_bandwidth_percent', 1, 'absolute'),
  gpuProcesses: chart(GPU + 'processes_mem'),
  cpuSensor: chart(CPU_SENSOR),
  fans: chart(FAN_SENSOR),
  io: chart('system.io', 1, 'absolute'),
  net: chart(NETWORK, 1, 'absolute'),
  netSpeed: chart('net_speed.enp5s0'),
} as const

type Value = number | null
type Point = readonly [number, ...(Value | readonly Value[])[]]
interface Samples { labels: string[]; data: Point[]; point?: { value: number } }
export interface NetdataResponse extends NetdataProcessResponse { labels?: string[]; data?: Point[]; result?: Samples }

type Read = (path: string) => Samples | undefined
type ChartRoute = { paths: readonly string[]; rows: (read: Read) => Row[] }
export type Route = ChartRoute | { paths: readonly [string]; processMetric: 'CPU' | 'Resident' }

function samples(response: NetdataResponse | undefined): Samples | undefined {
  if (!response) return undefined
  if (response.result) return response.result
  return response.labels && response.data ? { labels: response.labels, data: response.data } : undefined
}

function value(point: Point | undefined, index: number, valueIndex = 0): Value {
  if (index < 1) return null
  const cell = point?.[index]
  return (typeof cell === 'number' ? cell : cell?.[valueIndex]) ?? null
}

export function latest(read: Read, path: string, label: string | readonly string[], unitScale = 1): Value {
  const data = read(path)
  const names = typeof label === 'string' ? [label] : label
  const cell = value(data?.data[0], data?.labels.findIndex(name => names.includes(name)) ?? -1, data?.point?.value)
  return cell === null ? null : cell / unitScale
}

const clock = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })

function history(read: Read, path: string, unit: string, scale = 1, dimension?: string | readonly string[]): SeriesRow[] {
  const data = read(path)
  if (!data?.data.length) return []
  const points = [...data.data].reverse()
  const sample_clocks = points.map(point => clock.format(point[0] * 1000))
  return data.labels.slice(1).flatMap((label, index) => {
    if (dimension && !(typeof dimension === 'string' ? dimension === label : dimension.includes(label))) return []
    const values = points.map(point => {
      const cell = value(point, index + 1, data.point?.value)
      return cell === null ? null : cell / scale
    })
    return [{ metric: label.split('@')[0], unit, sample_clocks, sample_timestamps: points.map(point => point[0]), values, latest_value: values.at(-1) ?? null }]
  })
}

export function series(path: string, unit: string, scale = 1, dimension?: string | readonly string[]): ChartRoute {
  return { paths: [path], rows: read => history(read, path, unit, scale, dimension) }
}

const vramSources = [paths.vram, paths.vramTotal, paths.vramPercent]
const vramRow = (read: Read) => ({
  vram_used_gb: latest(read, paths.vram, ['used', 'gpu0_fb_memory_used'], MIB_PER_GIB),
  vram_free_gb: latest(read, paths.vram, ['free', 'gpu0_fb_memory_free'], MIB_PER_GIB),
  vram_total_gb: latest(read, paths.vramTotal, 'selected', MIB_PER_GIB),
  vram_used_percent: latest(read, paths.vramPercent, ['used', 'gpu0_fb_memory_used']),
})
const processRoute: Route = {
  paths: [paths.gpuProcesses],
  rows: read => (read(paths.gpuProcesses)?.labels.slice(1) ?? []).flatMap(label => {
    // The provider labels NVIDIA processes with PID and command. Render the executable only.
    const [, pid, executable] = /^(\d+)\s+(\S+)/.exec(label) ?? []
    return pid ? [{ pid, process_name: executable.split('/').at(-1), vram_mb: latest(read, paths.gpuProcesses, label) }] : []
  }),
}
const cpuNow: Route = {
  paths: [paths.cpu, paths.frequency, paths.load, paths.pressure, paths.switches, paths.interrupts, paths.processes],
  rows: read => [{
    util_percent: latest(read, paths.cpu, 'selected'),
    load_1m: latest(read, paths.load, 'load1'),
    load_5m: latest(read, paths.load, 'load5'),
    load_15m: latest(read, paths.load, 'load15'),
    pressure_10s_percent: latest(read, paths.pressure, 'some 10'),
    context_switches_per_s: latest(read, paths.switches, 'switches'),
    interrupts_per_s: latest(read, paths.interrupts, 'interrupts'),
    processes_running: latest(read, paths.processes, 'running'),
  }],
}
const perCpu: Route = {
  paths: [paths.cores, paths.frequency],
  rows: read => (read(paths.cores)?.labels.slice(1) ?? []).map(label => {
    const cpu = label.split('@')[0].replace(/^cpu\./, '')
    return { core_index: cpu, thread_index: cpu, util_percent: latest(read, paths.cores, label), clock_ghz: latest(read, paths.frequency, cpu, 1000) }
  }),
}

const eventCharts = [chart('system.ctxt', 30), chart('system.intr', 30)]
const fanHistory = chart(FAN_SENSOR, 30)
const temperatures = [CPU_SENSOR, 'sensors.nct6687-isa-0a20_temperature', 'sensors.nvme-pci-1000_temperature', GPU + 'temperature'].map(name => chart(name))

export const NETDATA_ROUTES: Partial<Record<TelemetryRoute, Route>> = {
  summary: {
    paths: [...vramSources, paths.temperature],
    rows: read => [{ ...vramRow(read), gpu_temp_c: latest(read, paths.temperature, ['temp', 'gpu0_gpu_temp']),
      sampled_at: read(paths.temperature)?.data[0] ? new Date(read(paths.temperature)!.data[0][0] * 1000).toISOString() : null }],
  },
  cpu: cpuNow,
  cpu_now: cpuNow,
  cpu_cores: perCpu,
  cpu_threads: perCpu,
  memory: {
    paths: [paths.ram, paths.ramTotal, paths.available, paths.swap, paths.swapTotal, paths.swapPercent],
    rows: read => {
      const total = latest(read, paths.ramTotal, 'selected', MIB_PER_GIB)
      const available = latest(read, paths.available, ['avail', 'MemAvailable'], MIB_PER_GIB)
      const used = total == null || available == null ? null : Math.max(0, total - available)
      return [{
        mem_total_gb: total, mem_used_gb: used, mem_available_gb: available,
        mem_used_percent: used != null && total ? 100 * used / total : null,
        mem_cached_gb: latest(read, paths.ram, 'cached', MIB_PER_GIB),
        mem_buffers_gb: latest(read, paths.ram, 'buffers', MIB_PER_GIB),
        swap_total_gb: latest(read, paths.swapTotal, 'selected', MIB_PER_GIB),
        swap_used_gb: latest(read, paths.swap, 'used', MIB_PER_GIB),
        swap_used_percent: latest(read, paths.swapPercent, 'used'),
      }]
    },
  },
  gpu: {
    paths: [paths.gpu, paths.memoryController, paths.codec, paths.temperature, paths.gpuFan, paths.clocks, paths.pcie, paths.pciePercent],
    rows: read => [{
      sm_util_percent: latest(read, paths.gpu, ['utilization', 'gpu0_gpu_util']),
      mem_ctrl_percent: latest(read, paths.memoryController, ['utilization', 'gpu0_memory_util']),
      encoder_percent: latest(read, paths.codec, ['encoder', 'gpu0_encoder_util']),
      decoder_percent: latest(read, paths.codec, ['decoder', 'gpu0_decoder_util']),
      temp_c: latest(read, paths.temperature, ['temp', 'gpu0_gpu_temp']),
      fan_percent: latest(read, paths.gpuFan, ['speed', 'gpu0_fan_speed']),
      sm_clock_mhz: latest(read, paths.clocks, ['sm', 'gpu0_sm_clock']),
      mem_clock_mhz: latest(read, paths.clocks, ['mem', 'gpu0_mem_clock']),
      pcie_rx_kbps: latest(read, paths.pcie, ['rx', 'gpu0_rx_util']),
      pcie_tx_kbps: latest(read, paths.pcie, ['tx', 'gpu0_tx_util']),
    }],
  },
  vram: { paths: vramSources, rows: read => [vramRow(read)] },
  gpu_processes: processRoute,
  vram_processes: processRoute,
  top_cpu: { paths: [PROCESSES_PATH], processMetric: 'CPU' },
  memory_processes: { paths: [PROCESSES_PATH], processMetric: 'Resident' },
  sensors: {
    paths: temperatures,
    rows: read => temperatures.flatMap(path => (read(path)?.labels.slice(1) ?? []).map(label => ({
      sensor_label: path === paths.cpuSensor && (label === 'Tctl' || label.endsWith('_temp1')) ? 'CPU package' : label,
      sensor_group: path === paths.temperature ? 'GPU' : path === paths.cpuSensor ? 'CPU' : 'board',
      temp_c: latest(read, path, label),
    }))),
  },
  fans: {
    paths: [paths.fans, paths.gpuFan],
    rows: read => [
      ...(read(paths.fans)?.labels.slice(1) ?? []).map(label => ({ fan_label: label, rpm: latest(read, paths.fans, label) })),
      ...(read(paths.gpuFan)?.labels.slice(1) ?? []).map(label => ({ fan_label: 'GPU fan', duty_percent: latest(read, paths.gpuFan, label) })),
    ],
  },
  fan_history: { paths: [fanHistory], rows: read => history(read, fanHistory, 'RPM').map(row => ({ ...row, fan_label: row.metric })) },
  disk: {
    paths: [paths.io],
    rows: read => [{ disk_label: 'All disks', read_mb_s: latest(read, paths.io, 'in', KIB_PER_MB), write_mb_s: latest(read, paths.io, 'out', KIB_PER_MB) }],
  },
  network: {
    paths: [paths.net, paths.netSpeed],
    rows: read => [{
      interface_label: 'enp5s0', link_speed_mbps: latest(read, paths.netSpeed, 'speed', 1000),
      rx_mbps: latest(read, paths.net, 'received', 1000), tx_mbps: latest(read, paths.net, 'sent', 1000),
    }],
  },
  network_interfaces: {
    paths: [paths.net, paths.netSpeed],
    rows: read => [{
      interface_label: 'enp5s0', link_speed_mbps: latest(read, paths.netSpeed, 'speed', 1000),
      rx_mbps: latest(read, paths.net, 'received', 1000), tx_mbps: latest(read, paths.net, 'sent', 1000),
    }],
  },
  history_gpu_power_state: series(chart(GPU + 'power_state', 30), 'state'),
  history_gpu_core_clock: series(chart(GPU + 'clocks', 30), 'MHz', 1, ['sm', 'gpu0_sm_clock']),
  history_gpu_memory_clock: series(chart(GPU + 'clocks', 30), 'MHz', 1, ['mem', 'gpu0_mem_clock']),
  history_gpu_fan: series(chart(GPU + 'fan_speed', 30), '%'),
  history_cpu_percent: series(sum('system.cpu', 30, 'selected', ACTIVE_CPU_DIMENSIONS), '%'),
  history_cpu_threads: series(sum('cpu.cpu', 90, 'instance', ACTIVE_CPU_DIMENSIONS), '%'),
  history_cpu_total: series(sum('system.cpu', 30, 'selected', ACTIVE_CPU_DIMENSIONS), '%'),
  history_cpu_time: series(chart('system.cpu', 30), '%'),
  history_cpu_load: series(chart('system.load', 30), 'load'),
  history_cpu_pressure: series(chart('system.cpu_some_pressure', 30), '%'),
  history_cpu_events: {
    paths: eventCharts,
    rows: read => [...history(read, eventCharts[0], 'switches/s'), ...history(read, eventCharts[1], 'interrupts/s')],
  },
  history_cpu_forks: series(chart('system.forks', 30), 'processes/s'),
  history_cpu_run_queue: series(chart('system.processes', 30), 'processes'),
  history_gpu_sm_percent: series(chart(GPU + 'gpu_utilization', 30), '%'),
  history_gpu_mem_ctrl_percent: series(chart(GPU + 'mem_utilization', 30), '%'),
  history_gpu_encoder_percent: series(chart(GPU + 'encoder_utilization', 30), '%', 1, ['encoder', 'gpu0_encoder_util']),
  history_gpu_decoder_percent: series(chart(GPU + 'encoder_utilization', 30), '%', 1, ['decoder', 'gpu0_decoder_util']),
  history_gpu_temp_c: series(chart(GPU + 'temperature', 30), '°C'),
  history_vram_mb: series(chart(GPU + 'mem_usage', 30), 'GiB', MIB_PER_GIB),
  history_memory_mb: series(chart('system.ram', 30), 'GiB', MIB_PER_GIB),
  history_disk_mb_s: series(chart('system.io', 30, 'absolute'), 'MB/s', KIB_PER_MB),
  history_network_mbps: series(chart(NETWORK, 30, 'absolute'), 'Mb/s', 1000),
  history_pcie_bandwidth: series(chart(GPU + 'pci_bandwidth', 30, 'absolute'), 'KiB/s'),
  history_pcie_bandwidth_percent: series(chart(GPU + 'pci_bandwidth_percent', 30, 'absolute'), '%'),
}

export function telemetryEnvelope(route: Route, responses: ReadonlyMap<string, NetdataResponse | undefined>): Envelope {
  if ('processMetric' in route) return rankedProcesses(responses.get(route.paths[0]), route.processMetric)
  const read = (path: string) => samples(responses.get(path))
  return { rows: route.rows(read) }
}
