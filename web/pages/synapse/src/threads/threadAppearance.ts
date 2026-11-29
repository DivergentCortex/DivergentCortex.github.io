/** Identity colours refer to Foundation tokens. Every project has a --cortex-project-<name> shade;
    a name with no shade falls back to the neutral project token through the var() fallback. */
const PROJECT_TOKEN_NAME = /^[a-z0-9-]+$/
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
  const name = project_name?.toLowerCase().replace(/[\s_]+/g, '-') ?? ''
  return PROJECT_TOKEN_NAME.test(name) ? `var(--cortex-project-${name}, var(--cortex-project-fallback))` : 'var(--cortex-project-fallback)'
}
export function providerColor(sender_model_provider: string | null): string {
  return (sender_model_provider && providerTokens[sender_model_provider]) || 'var(--cortex-steel-bright)'
}
