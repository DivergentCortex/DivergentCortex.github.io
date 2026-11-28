// Display transcriptions from the operator's Usage, Pipeline, Quotas and Fleet captures.
export const kpis = [
  { label: 'Estimated generation cost', value: '$18,969.32', evidence: '14 models priced · 3 unpriced', icon: 'coverage' },
  { label: 'Tracked tokens', value: '702,727,829', evidence: '4 sources · 51 projects', icon: 'tokens' },
  { label: 'Usage events', value: '322,255', evidence: 'token-usage entries', icon: 'evidence' },
  { label: 'Cache savings', value: '$221,525.02', evidence: 'vs uncached input price · 14 models priced · 3 unpriced', icon: 'coverage' },
] as const

type Adapter = readonly [name: string, percent: number, value: string, files: string, kind: string, activity: string, alert?: string]
export const adapters: readonly Adapter[] = [
  ['anthropic_usage', 100, '100.0%', '22 / 22 files', 'tail', 'idle'],
  ['antigravity', 100, '100.0%', '376 / 376 files', 'tail', 'idle'],
  ['antigravity_database', 100, '100.0%', '1 / 1 files', 'tail', 'idle'],
  ['chatgpt_export', 100, '100.0%', '495 / 495 files', 'documents', 'idle'],
  ['claude_code', 40.2, '40.2%', '13,750 / 34,241 files', 'tail', 'processing', '2026-11-17…'],
  ['claude_code_archive', 100, '100.0%', '78 / 78 files', 'tail', 'idle'],
  ['claude_context', 100, '100.0%', '23 / 23 files', 'tail', 'idle'],
  ['claude_cowork', 100, '100.0%', '159 / 159 files', 'tail', 'idle'],
  ['claude_cowork_manifest', 100, '100.0%', '159 / 159 files', 'documents', 'idle', '2026-11-03…'],
  ['claude_desktop', 100, '100.0%', '876 / 876 files', 'documents', 'idle'],
  ['codex', 100, '100.0%', '3,613 / 3,613 files', 'tail', 'idle', '2026-11-24…'],
  ['cortex_session', 100, '100.0%', '1,384 / 1,384 files', 'tail', 'idle'],
  ['cortex_text', 100, '100.0%', '3,629 / 3,629 files', 'tail', 'idle'],
  ['gemini', 100, '100.0%', '100 / 100 files', 'tail', 'idle', '2026-11-03…'],
  ['grok_chat', 100, '100.0%', '38 / 38 files', 'tail', 'idle'],
  ['grok_session_docs', 100, '100.0%', '56 / 56 files', 'documents', 'idle'],
  ['grok_updates', 100, '100.0%', '38 / 38 files', 'tail', 'idle'],
  ['perplexity_export', 100, '100.0%', '1 / 1 files', 'documents', 'idle'],
]

export const quotas = [
  { name: 'claude', title: '5-Hour Session Quota Used', access: 'open', status: 'good',
    source: 'anthropic_usage_cli · Claude subscription', percent: 50, value: '50.0% used', reset: '2026-11-24 23:40:00 · 8m ago' },
  { name: 'codex', title: 'Primary quota', access: 'stale', status: 'warning',
    source: 'codex_wham_usage', percent: 1, value: '1.0% used', reset: '2026-12-01 08:28:35 · 857m ago' },
] as const

export const fleet = {
  name: 'myelindrite-synap…',
  provider: 'claude',
  role: 'advisor',
  activity: 'working',
  lastSeen: '2026-11-25 13:16:17',
} as const
