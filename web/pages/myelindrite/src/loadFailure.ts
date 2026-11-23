import { initBrowserLog, logError } from '@modules/tslogger/browser'
import clientLog from '../config/client-log.json'

/** Entry the page loader imports when the version manifest or the page bundle cannot be loaded. */
export function reportLoadFailure(asset: string, error: unknown): void {
  initBrowserLog({ endpoint: clientLog.endpoint, context: clientLog.context })
  const reason = error instanceof Error ? error.message : String(error)
  logError(new Error('MyelinDrite page load failed for ' + asset + ': ' + reason), { source: 'myelindrite.page.load', data: { asset } })
}
