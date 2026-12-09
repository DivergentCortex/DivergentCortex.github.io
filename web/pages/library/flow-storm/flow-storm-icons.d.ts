/* flow-storm-icons.js attaches FlowStormIcons to window when loaded. */
declare global {
  interface Window { FlowStormIcons?: Record<string, string> }
}
export {}
