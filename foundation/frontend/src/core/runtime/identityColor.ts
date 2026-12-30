/**
 * Identity colours for a project name and a provider name, read from the Foundation identity tokens.
 * These name who and where; they never carry status, and an unfamiliar identity takes the neutral fallback.
 */
const projectTokens: Record<string, string> = {
  myelindrite: 'var(--cortex-project-myelindrite)',
  'cortex-awlwrite': 'var(--cortex-project-cortex-awlwrite)',
  'career-vulture': 'var(--cortex-project-career-vulture)',
  'cortex-toolbox': 'var(--cortex-project-cortex-toolbox)',
  'cortex-pg-mcp': 'var(--cortex-project-cortex-pg-mcp)',
  'dowser-vscode': 'var(--cortex-project-dowser-vscode)',
  palimpsest: 'var(--cortex-project-palimpsest)',
  'office-2026': 'var(--cortex-project-office-2026)',
  'threat-analysis': 'var(--cortex-project-threat-analysis)',
}
const providerTokens: Record<string, string> = {
  'anthropic/claude': 'var(--cortex-seat-claude)',
  'openai/codex': 'var(--cortex-seat-codex)',
  'google/gemini': 'var(--cortex-seat-gemini)',
  'xai/grok': 'var(--cortex-seat-grok)',
  claude: 'var(--cortex-seat-claude)',
  codex: 'var(--cortex-seat-codex)',
  gemini: 'var(--cortex-seat-gemini)',
  grok: 'var(--cortex-seat-grok)',
}

export function projectColor(project_name: string | null): string {
  return (project_name && projectTokens[project_name.toLowerCase().replace(/\s+/g, '-')]) || 'var(--cortex-project-fallback)'
}

export function providerColor(sender_model_provider: string | null): string {
  return (sender_model_provider && providerTokens[sender_model_provider]) || 'var(--cortex-steel-bright)'
}
