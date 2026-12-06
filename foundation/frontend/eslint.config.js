import babelParser from '@babel/eslint-parser'
const syntaxTypescript = import.meta.resolve('@babel/plugin-syntax-typescript')
import tailwindcss from 'eslint-plugin-tailwindcss'

export default [{
  files: ['**/*.{ts,tsx}'],
  languageOptions: {
    parser: babelParser,
    parserOptions: {
      requireConfigFile: false,
      babelOptions: { plugins: [[syntaxTypescript, { isTSX: true }]], parserOpts: { plugins: ['jsx'] } },
    },
  },
  plugins: { tailwindcss },
  settings: { tailwindcss: { cssConfigPath: new URL('./src/core/theme/base.css', import.meta.url).pathname } },
  rules: {
    'tailwindcss/no-custom-classname': ['error', {
      whitelist: [
        '^app-shell(?:__[a-z-]+)?$',
        '^arrival-veil(?:__[a-z-]+)?$',
        '^status-card(?:__[a-z-]+|--(?:ok|warning|critical|idle|loading))?$',
        '^status-card-grid$',
        '^error-notice(?:__[a-z-]+)?$',
        '^loader(?:__[a-z-]+|--(?:spinner|skeleton|inline|page|button))?$',
        '^cortex-(?:button|input|textarea|composer|select|toggle|badge|metric-pill|table|table-scroll|feed|gauge|workspace|control-row|field)(?:__[a-z-]+|--wide)?$',
        '^cortex-(?:backdrop|brand-mark)(?:__[a-z-]+)?$',
        '^cortex-toggle-label$',
        '^cortex-(?:choice|radio(?:-group|__indicator)?|input-group(?:__(?:leading|actions))?|action-toolbar)$',
        '^cortex-workspace--data$',
        '^cortex-attention(?:__[a-z-]+)?$',
        '^cortex-(?:dialog(?:-overlay|-heading)?|tooltip|content-state|chart(?:-region|-observations)?)$',
        '^cortex-table-loading$',
        '^cortex-dialog-title-group$',
        '^cortex-source(?:-dialog|__[a-z-]+)?$',
        '^cortex-metric-tile(?:__[a-z-]+)?$',
        '^cortex-metric-list(?:__[a-z-]+)?$',
        '^cortex-data-board-row$',
        '^cortex-choice-tiles?$',
        '^cortex-choice-tile__[a-z-]+$',
        '^cortex-choice-group(?:__(?:label|count))?$',
        '^cortex-dialog-heading__(?:title|notice)$',
        '^cortex-(?:code|terminal)(?:__[a-z-]+)?$',
        '^cortex-(?:field|section)-label$',
        '^cortex-tag$',
        '^cortex-(?:card|well|chip-bar|select-box|activity|status-glyph|text-action|message|inline-form|batch|command|overview|overview-backdrop|overview-card|fact|meter|share|thumbs)(?:__[a-z-]+)?$',
        '^cortex-message--column-header$',
        '^cortex-agent-card__provider$',
        '^cortex-respond(?:--wide-preview)?$',
        '^cortex-respond__recipient-(?:fields|actions)$',
        '^cortex-(?:lane(?:__(?:header|agents|agent|messages))?|lanes|row(?:__(?:main|chips|body))?|message-list__count|threads__foot|handoff__actions)$',
        '^cortex-tone--(?:quiet|violet|frost|sodium|ok|warning|critical)$',
        '^cortex-(?:action-menu|agent-card|balanced-card-frame|balanced-card-grid|balanced-card-probe|breakdown|chart-observations|column-heading|data-card-chart|data-card-evidence-row|data-card-note|data-card-reading-row|data-card-stat|data-card-stats|fact-strip|fact-strip-frame|fact-strip-probe|identity-label|ink-text|limit-gauge|limit-gauges|list-detail|page|page-header|page-section|page-toolbar|panel|pick-list|pick-row|provider-name|provider-quota|record-block|section-header|selection-list|served-table|snapshot-stamp|state-mark|state-value|status-strip|unserved|value-state-label|workspace-frame)(?:__[a-z-]+|--[a-z-]+)?$',
        '^cv-(?:icon|status|provider|time|provider-badge)$',
      ],
    }],
    'tailwindcss/no-arbitrary-value': 'error',
    'no-console': 'error',
  },
}, {
  files: ['src/core/**/*.{ts,tsx}'],
  ignores: ['src/core/runtime/Runtime.tsx'],
  rules: { 'no-restricted-imports': ['error', { patterns: ['virtual:cortex-site', '**/features/*'] }] },
}]
