import { chart, latest, NETDATA_ALARMS, NETDATA_ROUTES, series, sum, type Route } from './netdata'
import type { TelemetryRoute } from './routes'

export const NETDATA_INVENTORY = '/upstream/telemetry/api/v1/charts'

interface NetdataChart {
  id: string
  context: string
  family: string
  units: string
  dimensions: Record<string, { name: string }>
  chart_labels?: Record<string, string>
}

export interface NetdataInventory { charts: Record<string, NetdataChart> }

const AMD_UTILIZATION = 'amdgpu.gpu_utilization'
const AMD_CONTEXTS = {
  usage: AMD_UTILIZATION,
  vram: 'amdgpu.gpu_mem_vram_usage',
  vramPercent: 'amdgpu.gpu_mem_vram_usage_perc',
  gtt: 'amdgpu.gpu_mem_gtt_usage',
  coreClock: 'amdgpu.gpu_clk_frequency',
  memoryClock: 'amdgpu.gpu_mem_clk_frequency',
} as const

function dimensions(source: NetdataChart, id: string): string[] {
  const displayName = source.dimensions[id]?.name
  return displayName ? [id, displayName] : [id]
}

export function gpuDevices(inventory: NetdataInventory | undefined) {
  const charts = Object.values(inventory?.charts ?? {})
  const nvidia = charts.find(item => item.context === 'nvidia_smi.gpu_utilization')
  return [
    ...(nvidia || !inventory ? [{ id: 'nvidia', label: nvidia?.family ?? 'NVIDIA', amd: false }] : []),
    ...charts.filter(item => item.context === AMD_UTILIZATION).map(item => ({
      id: item.id, label: item.id.replace(`${AMD_UTILIZATION}_`, '').replaceAll('_', ' '), amd: true,
    })),
  ]
}

function amdRoutes(charts: readonly NetdataChart[], gpu: string): Partial<Record<TelemetryRoute, Route>> {
  const suffix = gpu.slice(AMD_UTILIZATION.length)
  const source = (context: string) => charts.find(item => item.context === context && item.id === `${context}${suffix}`)
  const usage = source(AMD_CONTEXTS.usage)
  const vram = source(AMD_CONTEXTS.vram)
  const vramPercent = source(AMD_CONTEXTS.vramPercent)
  const gtt = source(AMD_CONTEXTS.gtt)
  const core = source(AMD_CONTEXTS.coreClock)
  const memory = source(AMD_CONTEXTS.memoryClock)
  // Sensor charts name no card, so they are attributed only when no other AMD card is listed.
  const onlyAmdCard = charts.every(item => item.context !== AMD_UTILIZATION || item.id === gpu)
  const amdSensor = (context: string) => {
    const [match, other] = charts.filter(item => item.context === context && item.id.startsWith('sensors.amdgpu-'))
    return onlyAmdCard && !other ? match : undefined
  }
  const temperature = amdSensor('sensors.temperature')
  const power = amdSensor('sensors.power')
  const history = (item: NetdataChart | undefined, unit = item?.units ?? '') =>
    item ? series(chart(item.id, 30), unit) : undefined
  const vramPath = vram ? chart(vram.id) : null
  const totalPath = vram ? sum(AMD_CONTEXTS.vram, 1, 'selected', undefined, vram.id) : null
  const percentPath = vramPercent ? chart(vramPercent.id) : null
  const temperaturePath = temperature ? chart(temperature.id) : null
  const powerPath = power ? chart(power.id) : null

  return {
    gpu: usage ? {
      paths: [chart(usage.id), ...(core ? [chart(core.id)] : []), ...(memory ? [chart(memory.id)] : []),
        ...(temperaturePath ? [temperaturePath] : []), ...(powerPath ? [powerPath] : [])],
      rows: read => [{
        sm_util_percent: latest(read, chart(usage.id), dimensions(usage, 'utilization')),
        sm_clock_mhz: core ? latest(read, chart(core.id), dimensions(core, 'frequency')) : null,
        mem_clock_mhz: memory ? latest(read, chart(memory.id), dimensions(memory, 'frequency')) : null,
        temp_c: temperature && temperaturePath ? latest(read, temperaturePath, Object.keys(temperature.dimensions).flatMap(id => dimensions(temperature, id))) : null,
        power_w: power && powerPath ? latest(read, powerPath, Object.keys(power.dimensions).flatMap(id => dimensions(power, id))) : null,
      }],
    } : undefined,
    vram: vram && vramPath ? {
      paths: [vramPath, ...(totalPath ? [totalPath] : []), ...(percentPath ? [percentPath] : [])],
      rows: read => [{
        vram_used_bytes: latest(read, vramPath, dimensions(vram, 'used')),
        vram_free_bytes: latest(read, vramPath, dimensions(vram, 'free')),
        vram_total_bytes: totalPath ? latest(read, totalPath, 'selected') : null,
        vram_used_percent: vramPercent && percentPath ? latest(read, percentPath, dimensions(vramPercent, 'usage')) : null,
      }],
    } : undefined,
    vram_processes: undefined,
    history_gpu_sm_percent: history(usage, '%'),
    history_gpu_core_clock: history(core),
    history_gpu_memory_clock: history(memory),
    history_gpu_gtt: history(gtt),
    history_gpu_temp_c: history(temperature, '°C'),
    history_power_w: history(power, 'W'),
    history_vram_mb: history(vram),
    history_gpu_mem_ctrl_percent: undefined,
    history_gpu_encoder_percent: undefined,
    history_gpu_decoder_percent: undefined,
    history_gpu_power_state: undefined,
    history_gpu_fan: undefined,
    history_pcie_bandwidth: undefined,
    history_pcie_bandwidth_percent: undefined,
  }
}

export function networkDevices(inventory: NetdataInventory | undefined) {
  const charts = Object.values(inventory?.charts ?? {})
  const names = new Set(charts.filter(item => ['net.net', 'net.operstate', 'net.drops', 'net.errors'].includes(item.context))
    .map(item => item.family))
  return Array.from(names, id => ({ id, label: id, throughput: charts.some(item => item.context === 'net.net' && item.family === id) }))
    .sort((left, right) => left.label.localeCompare(right.label))
}

export function telemetryRoutes(inventory: NetdataInventory | undefined, gpu: string, allSensors: boolean, idleCpu?: string) {
  if (!inventory) return NETDATA_ROUTES
  const charts = Object.values(inventory.charts)
  const routes = { ...NETDATA_ROUTES }
  if (idleCpu && inventory.charts[idleCpu]) routes.history_cpu_idle = series(chart(idleCpu, 30), '%')
  const disk = charts.find(item => item.context === 'disk.io' && item.id.startsWith('disk.nvme'))
    ?? charts.find(item => item.context === 'disk.io')
  if (disk) {
    const now = chart(disk.id, 1, 'absolute')
    routes.disk = {
      paths: [now],
      rows: read => [{ disk_label: disk.family, read_kib_s: latest(read, now, dimensions(disk, 'reads')),
        write_kib_s: latest(read, now, dimensions(disk, 'writes')) }],
    }
    routes.history_disk_mb_s = series(chart(disk.id, 30, 'absolute'), disk.units)
  }
  const interfaces = charts.filter(item => item.context === 'net.net')
  const aggregate = charts.find(item => item.context === 'system.net')
  const network = interfaces.find(item => item.family === 'enp5s0') ?? aggregate ?? interfaces[0]
  if (network) routes.history_network_mbps = series(chart(network.id, 30, 'absolute'), network.units)
  if (aggregate) routes.history_network_aggregate = series(chart(aggregate.id, 30, 'absolute'), aggregate.units)
  const link = (name: string, context: string) => charts.find(item => item.context === context && item.family === name)
  const history = (source: NetdataChart | undefined) =>
    source ? series(chart(source.id, 30, 'absolute'), source.units) : undefined
  const devices = networkDevices(inventory)
  const interfaceHistory = (context: string): Route | undefined => {
    const sources = devices.flatMap(({ id }) => {
      const definition = history(link(id, context))
      return definition ? [{ id, definition }] : []
    })
    if (!sources.length) return undefined
    return { paths: sources.flatMap(({ definition }) => definition.paths),
      rows: (read, response) => sources.flatMap(({ id, definition }) =>
        definition.rows(read, response).map(row => ({ ...row, interface_label: id }))) }
  }
  routes.history_network_interface = interfaceHistory('net.net')
  routes.history_network_interface_drops = interfaceHistory('net.drops')
  routes.history_network_interface_errors = interfaceHistory('net.errors')
  routes.history_network_tcp_connections = history(inventory.charts['ip.tcpsock'])
  routes.history_network_tcp_errors = history(inventory.charts['ip.tcperrors'])
  routes.history_network_tcp_handshakes = history(inventory.charts['ip.tcphandshake'])

  const networkRows = devices.map(({ id }) => ({
    id, bandwidth: link(id, 'net.net'), state: link(id, 'net.operstate'), speed: link(id, 'net.speed'),
  }))
  if (networkRows.length) {
    const current = (item: NetdataChart) => chart(item.id, 1, 'absolute')
    routes.network_interfaces = {
      paths: [...networkRows.flatMap(({ bandwidth, state, speed }) =>
        [bandwidth, state, speed].flatMap(item => item ? [current(item)] : [])), NETDATA_ALARMS],
      rows: (read, response) => {
        const alarms = response(NETDATA_ALARMS)?.alarms
        return networkRows.map(({ id, bandwidth, state, speed }) => {
          const stateKey = state && Object.keys(state.dimensions)
            .find(key => latest(read, current(state), dimensions(state, key)) === 1)
          const speedKey = speed && Object.keys(speed.dimensions)[0]
          const linkSpeed = speed && speedKey ? latest(read, current(speed), dimensions(speed, speedKey)) : null
          // Netdata's traffic overflow alarms carry each direction's share of the link speed.
          const utilization = (direction: 'received' | 'sent') =>
            bandwidth ? alarms?.[`${bandwidth.id}.1m_${direction}_traffic_overflow`]?.value ?? null : null
          return { interface_label: id, operational_state: stateKey ?? null,
            rx_kilobits_s: bandwidth ? latest(read, current(bandwidth), dimensions(bandwidth, 'received')) : null,
            tx_kilobits_s: bandwidth ? latest(read, current(bandwidth), dimensions(bandwidth, 'sent')) : null,
            link_speed_kilobits_s: linkSpeed != null && linkSpeed > 0 ? linkSpeed : null,
            rx_percent: utilization('received'), tx_percent: utilization('sent') }
        })
      },
    }
  }

  const cpuSensor = charts.find(item => item.context === 'sensors.temperature' && item.id.startsWith('sensors.k10temp-'))
    ?? charts.find(item => item.context === 'sensors.temperature' && Object.values(item.dimensions).some(dimension => dimension.name === 'Tctl'))
  const sensors = allSensors
    ? charts.filter(item => item.context === 'sensors.temperature' || item.context === 'nvidia_smi.temperature')
    : cpuSensor ? [cpuSensor] : []
  if (sensors.length) {
    routes.sensors = {
      paths: sensors.map(item => chart(item.id)),
      rows: read => sensors.flatMap(item => Object.keys(item.dimensions).map(id => {
        const label = item.dimensions[id].name || id
        return {
          sensor_id: `${item.id}:${id}`,
          sensor_label: item === cpuSensor && (label === 'Tctl' || id.endsWith('_temp1')) ? 'CPU package' : label,
          sensor_group: item === cpuSensor ? 'CPU' : item.id.startsWith('nvidia_smi') ? item.family : item.id.split('.').at(-1)?.replace(/_temperature$/, ''),
          temp_c: latest(read, chart(item.id), dimensions(item, id)),
        }
      }).filter(row => row.temp_c != null)),
    }
  }
  if (allSensors) {
    const voltageCharts = charts.filter(item => item.context === 'sensors.voltage')
    if (voltageCharts.length) routes.sensor_voltages = {
      paths: voltageCharts.map(item => chart(item.id)),
      rows: read => voltageCharts.flatMap(item => Object.keys(item.dimensions).map(id => ({
        sensor_id: `${item.id}:${id}`, sensor_label: item.dimensions[id].name || id,
        voltage_v: latest(read, chart(item.id), dimensions(item, id)),
      })).filter(row => row.voltage_v != null)),
    }
  }
  if (gpu.startsWith(AMD_UTILIZATION)) Object.assign(routes, amdRoutes(charts, gpu))
  return routes
}
