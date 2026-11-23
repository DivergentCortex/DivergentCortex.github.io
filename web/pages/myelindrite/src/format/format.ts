/** Display formatting only: plural words, a server value mapped to a token. Nothing here calculates. */
const SEAT_TOKEN: Record<string, string> = {
  claude: 'var(--cortex-seat-claude)',
  gemini: 'var(--cortex-seat-gemini)',
  codex: 'var(--cortex-seat-codex)',
  grok: 'var(--cortex-seat-grok)',
}
const LOG_TONE: Record<string, string> = { Info: 'info', Success: 'ok', Warning: 'warning', Error: 'critical', Verbose: 'verbose' }

export const FORMAT = {
  count: (n: number, word: string): string => n + ' ' + word + (n === 1 ? '' : 's'),
  seat: (provider: string): string => SEAT_TOKEN[provider] ?? 'var(--cortex-steel-bright)',
  initial: (provider: string): string => provider.slice(0, 1).toUpperCase(),
  logTone: (severity: string): string => LOG_TONE[severity] ?? 'info',
  severity: (severity: string): string => severity.toUpperCase(),
  iconUrl: (icon: string): string => `url(./assets/icons/${icon.split('/').pop()})`,
}
