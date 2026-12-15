import { displayLabel, type LabelMap } from '@/core/format/labels'

/** Telemetry serves no humanized label overrides yet; served names fall back to underscore-to-space. */
const LABELS: LabelMap = {
  received: 'Received', sent: 'Sent', CurrEstab: 'Established TCP connections',
  InErrs: 'Incoming TCP errors', InCsumErrors: 'Checksum errors', RetransSegs: 'Retransmissions',
  EstabResets: 'Established connections reset', OutRsts: 'Reset packets sent',
  AttemptFails: 'Failed connection attempts', SynRetrans: 'Handshake retries', TCPSynRetrans: 'Handshake retries',
  interface_label: 'Interface', operational_state: 'Link state', rx_mbps: 'Received', tx_mbps: 'Sent',
  link_speed_mbps: 'Link speed', rx_percent: 'Receive utilization', tx_percent: 'Send utilization',
  rx_kilobits_s: 'Received', tx_kilobits_s: 'Sent', link_speed_kilobits_s: 'Link speed',
}

/** A history series is a direction on its card's own scale, so it takes no column qualifier. */
const SERIES_LABELS: LabelMap = { ...LABELS, rx: 'Receive', tx: 'Send', rx_percent: 'Receive', tx_percent: 'Send' }

/** The screen label for a served history series name. */
export function seriesFieldLabel(raw: string | null | undefined): string {
  return displayLabel(SERIES_LABELS, raw)
}

/** The screen label for a served column name. */
export function fieldLabel(raw: string | null | undefined): string {
  return displayLabel(LABELS, raw)
}
