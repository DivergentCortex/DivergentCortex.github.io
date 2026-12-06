import type { AreaId } from './types'

/** Every route Telemetry reads, ported one for one from the demo's root config/paths.json captures map. */
export const ROUTES = [
  'summary', 'runtimes', 'cpu', 'cpu_threads', 'gpu', 'vram', 'vram_processes', 'memory', 'memory_processes',
  'bottleneck', 'history_vram_mb', 'history_gpu_temp_c', 'history_power_w', 'history_cpu_percent',
  'history_cpu_threads', 'cpu_now', 'cpu_cores', 'history_cpu_total', 'history_cpu_time', 'history_cpu_load',
  'history_cpu_pressure', 'history_cpu_events', 'history_cpu_forks', 'history_cpu_run_queue',
  'sensors', 'fans', 'fan_history', 'top_cpu', 'gpu_processes', 'llama_server', 'models',
  'history_memory_mb', 'disk', 'network', 'network_interfaces', 'history_disk_mb_s', 'history_network_mbps',
  'gpu_spec', 'history_gpu_sm_percent', 'history_gpu_mem_ctrl_percent', 'history_gpu_encoder_percent',
  'history_gpu_decoder_percent', 'history_pcie_bandwidth', 'history_pcie_bandwidth_percent',
  'history_gpu_power_state', 'history_gpu_core_clock', 'history_gpu_memory_clock', 'history_gpu_fan', 'history_gpu_gtt',
  'history_cpu_idle', 'history_network_aggregate', 'sensor_voltages',
  'history_network_interface', 'history_network_interface_drops',
  'history_network_interface_errors', 'history_network_tcp_connections', 'history_network_tcp_errors',
  'history_network_tcp_handshakes',
] as const
export type TelemetryRoute = typeof ROUTES[number]

/** One history read per metric Overview holds, in the order the page draws them. GPU's own temp and power history
 * moved to the GPU page's own route list below - Overview keeps only the VRAM glance. */
export const HISTORY_ROUTES = ['history_vram_mb', 'history_cpu_threads', 'history_memory_mb', 'history_disk_mb_s', 'history_network_mbps'] as const

/** The CPU page's own reads. */
const CPU_ROUTES = ['cpu_now', 'cpu_cores', 'history_cpu_threads', 'history_cpu_total', 'history_cpu_time', 'history_cpu_load', 'history_cpu_pressure', 'history_cpu_run_queue', 'history_cpu_events', 'history_cpu_forks', 'history_cpu_idle'] as const

/** The GPU-detail page's own history reads, beyond the ones Overview already carries. */
const GPU_HISTORY_ROUTES = ['history_gpu_sm_percent', 'history_gpu_mem_ctrl_percent', 'history_gpu_encoder_percent', 'history_gpu_decoder_percent', 'history_pcie_bandwidth', 'history_pcie_bandwidth_percent',
  'history_gpu_power_state', 'history_gpu_core_clock', 'history_gpu_memory_clock', 'history_gpu_fan', 'history_gpu_gtt'] as const

/** The reads behind the header every area shows: CPU, its temperature, RAM, VRAM, GPU temperature and runtimes. */
export const HEADER_ROUTES = ['summary', 'runtimes', 'cpu_now', 'sensors', 'memory'] as const

/** The routes each area reads, the header's reads first. */
export const AREA_ROUTES: Record<AreaId, readonly TelemetryRoute[]> = {
  overview: [...HEADER_ROUTES, 'disk', 'network', 'network_interfaces', 'history_network_aggregate', ...HISTORY_ROUTES],
  cpu: [...HEADER_ROUTES, ...CPU_ROUTES],
  gpu: [...HEADER_ROUTES, 'gpu', 'vram', 'vram_processes', 'gpu_spec', 'history_gpu_temp_c', 'history_power_w', 'history_vram_mb', ...GPU_HISTORY_ROUTES],
  thermals: [...HEADER_ROUTES, 'fans', 'fan_history', 'sensor_voltages'],
  network: ['network_interfaces', 'history_network_aggregate', 'history_network_interface',
    'history_network_interface_drops', 'history_network_interface_errors',
    'history_network_tcp_connections', 'history_network_tcp_errors', 'history_network_tcp_handshakes'],
  processes: [...HEADER_ROUTES, 'top_cpu', 'memory_processes'],
  lab: [...HEADER_ROUTES, 'llama_server', 'models'],
}

