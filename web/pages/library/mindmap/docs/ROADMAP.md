# ROADMAP

## Flow Storm

### In progress
- Static HTML: a config renders as a crawlable text reference, collapsed by default, from the same config as the interactive chart
- One workspace with selectable workflows instead of stacked charts

### Planned
- Camera tilt and dolly into a group, with no free-rotating 3D (optional)
- In-page node and edge editing on top of the JSON editor
- Move the engine into Foundation (`_modules/ts/flow-storm`) once it is settled, so the site stops carrying a copy
- Publish `@divergentcortex/flow-storm` to npm, so outside projects install it without the rest of Divergent Cortex and the Divergent Cortex site takes a versioned release in place of its copied engine files. The package is built and checked but not on npm yet; [the Flow Storm README](../flow-storm/README.md#install) covers installing it today
- Mount by selector with the config as an option, `FlowStorm.mount('#workflow', { config: './workflow.json' })`. This is a proposed interface and does not run today: `mount` takes an element that carries `data-config`, as [TOOLS.md](TOOLS.md) describes

## Mind Storm

### Planned
- Separate the drawing engine from its page, so a host page embeds a map from a config the way it embeds a Flow Storm chart, then package it the same way as Flow Storm (`@divergentcortex/mind-storm`, a proposed name)
- Undo and redo
- Custom node shapes (circle, diamond, hexagon)
- Edge labels
- Search and filter nodes by label
- Minimap navigator for large maps
- Touch and mobile support

### Ideas
- Collaborative mode (WebRTC or shared URL state)
- Embed mode (iframe-friendly, no controls)
- Print-optimized CSS
