# Acceptance checklist

Check at two widths: 1440px and 924px. Tick every box, or list it under Known gaps in the PR with its reason.

## Foundation
- [ ] The tokens from `FOUNDATION.md § Tokens` are in `tokens.css`, and `grep -rE '#[0-9a-fA-F]{3,6}' sites/web/synapse` finds nothing.
- [ ] `Button` labels don't wrap at any width.
- [ ] All eight components (`Card`/`Well`, `ChipFilterBar`, `SelectBox`, `ActivityStrip`, `StatusGlyph`, `MessageRow` with `InlineEditor` and `InlineConfirm`, `BatchActionBar`, `Composer`) are on the Foundation Components page, with every state.
- [ ] Every interactive element shows the luminous focus outline when reached by keyboard.

## Layout
- [ ] Stream view: Agents and Threads sit side by side at 924px and both scroll on their own.
- [ ] Below 780px they stack, with Threads first.
- [ ] No horizontal scrollbar inside Threads or Agents at either width.
- [ ] No agent, sender or recipient name is truncated at either width. Only topics and task titles ellipsize.
- [ ] Lanes view: one column per selected project. "open in stream" switches to Stream with only that project selected.

## Project bar
- [ ] Each chip shows its project swatch, working count, stalled count and "N for you".
- [ ] Toggling chips changes Agents, Threads, the stats line and every hand-off count together.
- [ ] The last selected chip can't be turned off. "All projects" selects every project.
- [ ] The selection survives a reload.

## Agents
- [ ] Grouped by project. Within a group, sorted stuck, stalling, no signal, working, idle, then by tokens per minute.
- [ ] Each row shows name in seat colour, status glyph + word + age, task or "no task claimed", activity strip, terminal label, tokens per minute and session total.
- [ ] An agent awaiting the operator shows its question under its row. Clicking it filters Threads to "to you" and stages that message.
- [ ] Ticking the first agent switches the composer from Thread post to Skill.
- [ ] No banner appears at the top of the page for operator attention.

## Threads
- [ ] Messages to the operator have the attention ground and stripe. Critiques have the warning stripe.
- [ ] The operator's own messages show "you" as sender, never "● new", and offer revise and delete instead of whisper.
- [ ] Revise saves in place and the row shows "revised".
- [ ] Delete needs a reason; confirm stays disabled until one is typed.
- [ ] Filters: all, to you, from you, response requested, proposals & decisions.

## Copy rules (unit tests on `handoff.ts`)
- [ ] `isUnread` is false for every `sender_id === 'operator'` message.
- [ ] `unsent` excludes sent messages and messages older than their own project's last hand-off.
- [ ] `skipped` is exactly the unsent messages older than their own project's last hand-off. Two projects with different last hand-offs are computed separately.
- [ ] `lastN(…, 10, 'operator')` returns only operator messages, newest 10, oldest first.
- [ ] `boxState` returns `done` for a sent message even when it is staged.
- [ ] `formatForClipboard` with messages from two projects returns two blocks, each with `Source`, `Project: name (path)` and `Messages: n, #first to #last` headers, oldest first, `created_at` unchanged.
- [ ] Copying never changes `operator_unread`.

## Copy behaviour (in the browser)
- [ ] Copy new, unsent, selected, skipped and last-N each put the exact `formatForClipboard` text on the clipboard.
- [ ] After a copy, those messages show the grey sent box and "sent HH:MM", and are unstaged.
- [ ] If the clipboard write fails, nothing is marked sent, an error shows, and a selectable text box holds the text.
- [ ] Clicking a sent box clears that message's sent mark.
- [ ] "reset sent" needs a second click to confirm and only clears messages in the selected projects.
- [ ] "mark read" is disabled while a filter narrows the view.

## Composer
- [ ] Modes in this order: Skill, Slash command, MCP reload, Whisper, Thread post.
- [ ] Skill, Slash command, MCP reload and Whisper need at least one ticked agent; Send is disabled otherwise.
- [ ] Slash command history: the dropdown fills the input, and ↑ in an empty input recalls the last command. History is per project and per mode, and a command is pushed only after at least one target reports Delivered.
- [ ] The MCP reload note names the providers of the ticked agents.
- [ ] Without an operator session, every write control is disabled with "Sign in as operator" in its tooltip.
