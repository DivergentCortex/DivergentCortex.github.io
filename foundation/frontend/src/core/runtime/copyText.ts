import { log } from '@modules/tslogger/browser'

/** Copy text and report whether the clipboard accepted it. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (error) {
    log(`Clipboard write failed: ${String(error)}`, 'warning')
    return false
  }
}
