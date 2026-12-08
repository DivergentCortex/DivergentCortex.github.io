/** Each build reads the columns its source serves, in that source's units: the live path takes Netdata's,
 *  the showcase its capture's. No value is converted in the page. */
const showcase = Boolean(import.meta.env.VITE_SHOWCASE)
const column = (col: string, unit: string) => ({ col, unit })

const memory = (suffix: string, unit: string) => ({
  memUsed: column(`mem_used_${suffix}`, unit), memCached: column(`mem_cached_${suffix}`, unit),
  memBuffers: column(`mem_buffers_${suffix}`, unit), memAvailable: column(`mem_available_${suffix}`, unit),
  memTotal: column(`mem_total_${suffix}`, unit), swapUsed: column(`swap_used_${suffix}`, unit),
  swapTotal: column(`swap_total_${suffix}`, unit), vramUsed: column(`vram_used_${suffix}`, unit),
  vramFree: column(`vram_free_${suffix}`, unit), vramTotal: column(`vram_total_${suffix}`, unit),
})

export const SERVED = showcase ? {
  ...memory('gb', 'GiB'),
  clock: column('clock_ghz', 'GHz'),
  diskRead: column('read_mb_s', 'MB/s'), diskWrite: column('write_mb_s', 'MB/s'),
  linkSpeed: column('link_speed_mbps', 'Mb/s'), rx: column('rx_mbps', 'Mb/s'), tx: column('tx_mbps', 'Mb/s'),
  /** The network unit as the Overview detail writes it. */
  networkShortUnit: 'Mbps',
  pcieUnit: 'KB/s',
  processVram: column('vram_mb', 'MiB'),
  /** An interface counts as active from 1 kb/s, written in the served unit. */
  activeThroughput: 0.001,
} : {
  ...memory('mib', 'MiB'),
  clock: column('clock_mhz', 'MHz'),
  diskRead: column('read_kib_s', 'KiB/s'), diskWrite: column('write_kib_s', 'KiB/s'),
  linkSpeed: column('link_speed_kilobits_s', 'kilobits/s'),
  rx: column('rx_kilobits_s', 'kilobits/s'), tx: column('tx_kilobits_s', 'kilobits/s'),
  networkShortUnit: 'kilobits/s',
  pcieUnit: 'KiB/s',
  processVram: column('vram_mib', 'MiB'),
  activeThroughput: 1,
}

/** Netdata serves AMD video memory in bytes. */
export const AMD_VRAM = {
  vramUsed: column('vram_used_bytes', 'bytes'), vramFree: column('vram_free_bytes', 'bytes'), vramTotal: column('vram_total_bytes', 'bytes'),
}
