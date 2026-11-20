# Cortex Visage icon primitives

Only icons. This package does not replace Fleet cards, task cards, modals, typography, or navigation.

- `status/*.svg`: 12 custom animated status symbols, each a standalone SVG.
- `visage-icons.css`: shared minimal sizing, color, and reduced-motion styles.
- `visage-icons.js`: DOM factories for status, provider, and compact utility icons.
- `index.html`: isolated icon-only gallery for visual inspection.

## Provider marks

Uses real branded symbols from Lobe Icons for Claude, OpenAI Codex, Grok, Google Gemini, and DeepSeek. Source: https://github.com/lobehub/lobe-icons . The preview loads third-party brand assets from `@lobehub/icons-static-svg` via unpkg, and therefore requires network access. Do not draw substitutes or recolor brand marks. Brand rights belong to their owners.

For deployment, pin a package version and copy the relevant static SVG files from `node_modules/@lobehub/icons-static-svg/icons` into your application's existing public asset directory. Supply `baseUrl` to `providerIcon()` for your deployed path. Never depend on `@latest` for production.

## Host rules

`statusIcon('working',{duration:'22s'})` displays the supplied value, but does not calculate or reset it. The app retains state authority, timer semantics, and any SQL-derived calculations. The assets have no workflow side effects.

Agent state != task state != terminal state. Use the matching type, not a generic active icon for all three. Preserve accessible names via title/aria-label and explanatory tooltips. Status text can disappear visually without disappearing from screen-reader semantics.

## Recommended replacements for screenshots

- provider words (claude / codex / grok / gemini / deepseek) -> real brand icon; tooltip preserves provider name
- working / reviewing / idle / stuck and elapsed interval -> status glyph + actual timer
- `for you` -> forYou mark and preserve actionable banner/details in agent detail
- `moving` / `static` / `no capture` -> terminal activity glyphs with accessible labels
- `tokens/min` and session tokens -> tokens/session symbol before values; retain numbers
- `last heartbeat` -> heartbeat symbol before elapsed time; keep underlying timestamp
- task states (`needs rework`, `in progress`, `blocked`, `completed`) -> distinct task-state icon, not agent state
- owner / reviewer / builder / maestro / advisor -> role icon where meaning is obvious, tooltip supplies full text
- activity history / thread / evidence / ownership / skill -> utility symbols in dense headers and tabs

Do not replace task IDs, person/agent names, project names, descriptions, exact error details, or action names with unlabeled glyphs. These carry identity or operational meaning.

No GIF, canvas rendering, or image-generation output. Icons are SVG/CSS markup and branded SVG assets.
