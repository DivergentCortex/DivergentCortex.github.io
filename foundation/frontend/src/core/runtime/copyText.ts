import { log } from '@modules/tslogger/browser'

/** Copy text and report whether the clipboard accepted it. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      log('Writing to clipboard', 'info')
      await navigator.clipboard.writeText(text)
      log('Clipboard write succeeded', 'success')
      return true
    }
  } catch (error) {
    log(`Clipboard write failed, trying fallback: ${String(error)}`, 'warning')
  }

  let area: HTMLTextAreaElement | undefined
  try {
    area = document.createElement('textarea')
    area.value = text
    area.style.cssText = 'position:fixed;opacity:0;'
    document.body.appendChild(area)
    area.select()
    log('Writing to clipboard with fallback', 'info')
    if (document.execCommand('copy')) {
      log('Clipboard fallback succeeded', 'success')
      return true
    }
    log('Clipboard fallback returned failure', 'warning')
  } catch (error) {
    log(`Clipboard fallback failed: ${String(error)}`, 'warning')
  } finally {
    area?.remove()
  }
  return false
}
