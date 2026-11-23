---
version: "1.1"
name: Career Vulture
description: Dense desktop intelligence console for finding, scoring, reviewing, and advancing career opportunities.
colors:
  primary: "#2563EB"
  primary-hover: "#3B82F6"
  primary-pressed: "#1D4ED8"
  background: "#081220"
  surface: "#111C2E"
  surface-raised: "#1B263B"
  surface-hover: "#21304A"
  border: "#334155"
  border-strong: "#475569"
  on-surface: "#D7DBD4"
  on-surface-strong: "#F8FAFC"
  on-surface-muted: "#94A3B8"
  on-surface-faint: "#64748B"
  positive: "#10B981"
  positive-strong: "#22C55E"
  positive-container: "#065F46"
  reviewing: "#6D5DFB"
  interested: "#0EA5E9"
  warning: "#EAB308"
  warning-strong: "#F59E0B"
  danger: "#EF4444"
  score-excellent: "#22C55E"
  score-strong: "#3B82F6"
  score-good: "#A855F7"
  score-watch: "#EAB308"
  score-low: "#64748B"
typography:
  display:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: 650
    lineHeight: 1.25
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.3
  headline-sm:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.35
  body-lg:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.6
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.45
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0.04em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0.06em
  data-lg:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1
    fontFeature: "tnum"
  data-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.3
    fontFeature: "tnum"
rounded:
  none: 0px
  xs: 4px
  sm: 6px
  md: 8px
  lg: 10px
  xl: 12px
  full: 9999px
spacing:
  micro: 2px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
  sidebar-collapsed: 64px
  sidebar-expanded: 224px
  content-max: 1440px
  table-row: 64px
components:
  app-shell:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-surface}"
  sidebar:
    backgroundColor: "{colors.surface}"
    width: "{spacing.sidebar-expanded}"
    borderColor: "{colors.border}"
  card:
    backgroundColor: "{colors.surface-raised}"
    borderColor: "{colors.border}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-surface-strong}"
    rounded: "{rounded.sm}"
    height: 36px
    padding: 12px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.on-surface}"
    borderColor: "{colors.border-strong}"
    rounded: "{rounded.sm}"
    height: 36px
  input:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.on-surface}"
    borderColor: "{colors.border-strong}"
    rounded: "{rounded.sm}"
    height: 36px
    padding: 12px
  status-new:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-surface-strong}"
    rounded: "{rounded.full}"
  status-reviewing:
    backgroundColor: "{colors.reviewing}"
    textColor: "{colors.on-surface-strong}"
    rounded: "{rounded.full}"
  status-passed:
    backgroundColor: "{colors.positive}"
    textColor: "{colors.background}"
    rounded: "{rounded.full}"
  remote-badge:
    backgroundColor: "{colors.positive-container}"
    textColor: "#6EE7B7"
    rounded: "{rounded.full}"
  lane-badge:
    backgroundColor: "#1E3A5F"
    textColor: "#93C5FD"
    rounded: "{rounded.full}"
  score-ring:
    backgroundColor: "{colors.score-excellent}"
    textColor: "{colors.on-surface-strong}"
    rounded: "{rounded.full}"
    size: 52px
  data-table:
    backgroundColor: "{colors.surface-raised}"
    borderColor: "{colors.border}"
    rounded: "{rounded.lg}"
---

# Career Vulture Product Design System

## Overview

Career Vulture is a desktop opportunity intelligence console, not a generic job board and not a static report viewer. It hunts across many surfaces, scores what it finds, explains why a role matters, and keeps the candidate's working pipeline tied directly to the database.

The interface should feel like serious operations software with a predatory edge. Dense, calm, fast. The vulture identity supplies the personality. The application itself stays disciplined so hundreds of records can be scanned without visual fatigue.

The product serves one person doing real career work. It must answer four questions quickly:

1. What changed since the last hunt?
2. Which opportunities deserve attention first?
3. Why did each role score the way it did?
4. What action moves the pipeline forward?

The primary desktop frame uses a persistent navigation rail, a compact application header, and one scrollable content region. The database is the source of truth. Counts, status changes, notes, saved searches, scoring details, and hunt diagnostics update in place rather than producing another HTML report.

Brand marks may use the vulture, reticle, signal, and database motifs. Routine controls should use the simpler line icon set. Do not put a bird head on every screen.

## Colors

The palette keeps the existing report's navy and slate structure, then sharpens it with signal blue, score green, and a small amount of carrion bone. Most screens should be 80 percent neutral surfaces.

- **Background (#081220):** The outer application field. It prevents the interface from reading as flat black.
- **Surface (#111C2E):** Sidebar, header, and low-level containers.
- **Raised surface (#1B263B):** Tables, metric cards, detail panels, and report sections.
- **Signal blue (#2563EB):** The primary action, active navigation, links, selected rows, and focus state.
- **Score green (#10B981 / #22C55E):** High-value scores, passed states, healthy hunt signals, and positive movement.
- **Carrion bone (#D7DBD4):** Primary text and the pale portion of the mark. Use it instead of pure white for most text.
- **Review purple (#6D5DFB):** Reviewing state and the 76 to 82 scoring band.
- **Amber (#EAB308 / #F59E0B):** Watch items, partial data, local employer intelligence, and hunt warnings.
- **Red (#EF4444):** Failed hunt operations, invalid data, destructive actions, and rejected state. It should be uncommon.

Score color bands are fixed:

| Score | Token | Meaning |
| --- | --- | --- |
| 85 to 100 | `score-excellent` | Immediate review or application candidate |
| 80 to 84 | `score-strong` | Strong runner |
| 75 to 79 | `score-good` | Worth inspection |
| 67 to 74 | `score-watch` | Conditional or incomplete fit |
| 0 to 66 | `score-low` | Low priority or insufficient evidence |

Never rely on the color alone. The numeric score and status text remain visible.

## Typography

Inter is the product typeface. It is neutral enough for dense tables and still holds up in the wordmark. Use tabular numerals for scores, counts, salary values, query counts, and timestamps.

Page titles use `headline-lg`. Section titles use `headline-md` or `headline-sm`. Table content uses `body-md`. Column names, status labels, and metric labels use `label-sm`, uppercase only where the existing report already establishes that rhythm.

The application may use no more than three weights in one view: 400, 600, and 700. Long role names wrap to two lines before truncation. Company names and metadata use the muted text color, not a smaller unreadable size.

## Layout

The application is desktop first. The default window target is 1440 by 900, with a supported minimum of 1100 by 720.

The shell has three stable regions:

1. A 224 px expanded sidebar or 64 px collapsed rail.
2. A 56 px application header containing the compact lockup, global search, hunt state, notifications, and profile or settings access.
3. A fluid content pane with a 1440 px maximum working width and 24 px outer padding.

Use an 8 px base grid with 4 px micro adjustments. Dense table cells may use 12 px horizontal padding. Major sections use 24 to 32 px separation. Related controls sit together rather than floating at opposite edges of a wide container.

The main Hunt Report view follows this order:

1. Report title, generated time, hunt mode, surface count, and query count.
2. Metric strip.
3. Pipeline status filters and report search.
4. Executive summary and lane intelligence.
5. Top picks.
6. Strong runners.
7. Full pipeline.
8. Employer scout intelligence.
9. Surface performance and hunt diagnostics.
10. Recommended next actions.

The GUI may expose these as tabs, anchored sections, or split views, but none of them disappear from the product.

The layout supports three working modes without becoming three separate products:

- **Overview:** Metrics, summary, top picks, surface health, and next actions.
- **Pipeline:** Full-width database table with filters, saved views, and bulk actions.
- **Focus:** Split view with the pipeline on the left and a persistent job intelligence panel on the right.

Switching modes preserves the selected job, filters, sort, and scroll position. Users may resize the sidebar, table columns, and Focus panel. Those preferences persist between sessions.

Tables get the available width. Keep Score, Status, and row actions fixed. Allow Role / Company to absorb extra space. Salary and location should not wrap unless the window is below the preferred width.

## Elevation & Depth

Career Vulture uses tonal layers and borders, not floating glass and not big soft shadows.

The background, surface, and raised surface colors establish most hierarchy. Add a one-pixel border to cards, tables, inputs, and expanded details. A selected or expanded object changes its border to signal blue. Hover states lighten the surface slightly.

Use shadows only for menus, dialogs, and tooltips that physically overlap other content. The score ring may keep a tight internal shadow because it behaves like an instrument readout. Nothing should glow continuously.

## Shapes

The shape language is precise with controlled softness.

Cards and tables use 8 to 10 px corners. Inputs and buttons use 6 px. Status chips and score rings use a full radius. The brand emblem can use sharp facets, but the application controls must remain visually consistent with one another.

Icons use a 24 by 24 viewBox, a 1.75 px stroke, round caps, and round joins. Navigation icons render at 20 px. Compact table actions render at 16 px. Primary toolbar icons render at 20 or 24 px.

Focus indicators use a two-pixel signal blue outline with a two-pixel offset. Do not remove focus rings.

## Components

### Application shell

The shell keeps navigation and global actions available while content changes. The sidebar contains Hunt Report, Opportunities, Watchlist, Activity Feed, Saved Searches, and Settings. A hunt activity item may appear near the bottom while a hunt's sweep units are running.

The header contains global search, a sync or hunt state indicator, notifications, and the compact product lockup. Global search covers title, company, skill, location, source, notes, and employer scout records. `Ctrl+K` focuses it.

The shell should feel continuous. Navigation selection slides rather than flashes. Panels resize without exposing blank frames. Content skeletons match the final geometry so the interface does not jump when database results arrive.

### Workspace switcher

Provide Overview, Pipeline, and Focus as a compact segmented control or view menu. Saved workspaces capture view mode, panel sizes, filters, sort, grouping, visible columns, and active report section. Ship with useful defaults for Best Matches, New Today, Remote IAM, Local Employers, Applied, and Surface Health.

### Command palette

`Ctrl+K` opens a polished command surface, not only a text field. It searches jobs, employers, saved views, and actions from one place. Results are grouped and keyboard navigable. Commands include Run Hunt, Open Pipeline, Show New Jobs, Add Note, Change Status, Export View, Open Hunt Log, and Go to Settings.

Recent commands and recent records appear before typing. Command results show enough metadata to distinguish similar roles and employers.

### Report header

Show the report name, candidate or profile name when relevant, generated timestamp, hunt mode, surfaces swept, and query count. This is operational metadata, not a marketing hero.

Actions can include Run Hunt, Refresh from Database, Export, and Open Hunt Log. The primary action is Run Hunt. If a hunt is already running, replace it with a progress control and a safe cancel action.

### Metric strip

The metric strip supports both the legacy report metrics and the live pipeline metrics:

- Pipeline Total or Total Tracked
- New This Run
- Reviewing
- Applied
- Top Score
- Average Score
- Surfaces Swept
- Top Picks
- Strong Runners

The default row should show six metrics. Additional metrics move into a second row or a configurable overflow, not a horizontal scroll strip. Selecting a metric filters the pipeline when a meaningful filter exists.

### Pipeline status filters

Provide All, New, Interested, Reviewing, Applied, Interviewing, Passed, and Rejected. Each filter displays a live count from the database. Filters allow one active value by default, with multi-select available through the advanced filter panel.

Status changes write immediately to the database and appear in Activity Feed. Undo remains available for a short period after a change.

### Search and advanced filters

The report-level search filters title and company immediately, matching the existing HTML behavior. Advanced filters add score range, lane, status, location, remote, salary, source, date first seen, skills, and has posting URL.

The current filter set can be saved. Saved searches appear in the sidebar and can optionally notify when a new role matches.

### Executive summary

Keep the current narrative summary and lane analysis. It should describe what the hunt found, which lanes are active, important changes, and any market or data-quality caveats.

The summary is collapsible and editable. Store the generated text and user edits separately so refreshing the hunt does not overwrite manual notes without warning.

### Top pick card

A top pick card includes:

- Score ring
- Role title and company
- Salary
- Location and remote badge
- Target lane
- Source and first-seen time
- Concise rationale
- Experience match
- Skills chips
- Posting link
- Current pipeline status

Selecting the card expands its details. Match the current accordion behavior: opening one card closes the previously expanded card unless the user pins it. The expanded border uses signal blue.

Actions include Open Posting, Mark Interested, Move to Reviewing, Mark Applied, Add Note, and Dismiss. Do not hide the posting URL behind a tiny unlabeled icon.

### Strong runners

Strong runners use a compact table or dense card list for roles below the top-pick threshold. Preserve score, role, company, salary, lane, remote state, and posting access. The section supports sorting and can promote a role into Top Picks through a pinned state.

### Full pipeline table

The pipeline is the central working surface. Required columns are:

| Column | Behavior |
| --- | --- |
| Score | Numeric sort, fixed width, colored score badge |
| Role / Company | Primary label plus muted company line |
| Location | Includes remote badge when applicable |
| Salary | Normalized annual range when available, original value in details |
| Status | Editable workflow chip |
| Source | Human-readable source name |
| First Seen | Timestamp and relative age in tooltip |
| Actions | Expand, open posting, and overflow menu |

Preserve the current HTML report's sortable columns and immediate title/company filtering. Add keyboard selection, column resizing, column visibility, stable sort direction, and virtualized scrolling for the full database.

Expanding a row opens a detail panel without losing table position. The detail panel includes description excerpt, score explanation, matched and missing skills, target lane, provenance, duplicate records, notes, activity history, and application fields.

The table supports optional grouping by status, lane, source, company, location, or score band. Group headers show counts and can collapse independently. Density can be Compact, Standard, or Comfortable. Standard is the default.

Columns may be reordered by drag, resized, hidden, or restored. These controls must feel direct. Do not require a settings trip for ordinary table arrangement.

### Job intelligence panel

Focus mode opens a right-side panel between 420 and 640 px wide. It remains open while the user moves through the pipeline with `J` and `K`.

The panel header keeps score, status, role, company, salary, location, posting access, and previous or next controls visible. Its body uses these tabs:

- Overview
- Score
- Skills
- Notes
- Activity
- Source

Overview contains the short rationale and critical job facts. Score shows the full scoring breakdown. Skills separates matched, adjacent, and missing requirements. Notes supports autosaved text. Activity is the immutable record history. Source shows provenance, original values, duplicate records, and last-seen checks.

### Dashboard modules

Overview modules can be rearranged within a controlled grid. Allow hide, show, and reset, but do not turn the dashboard into an empty canvas. Modules have defined minimum and maximum spans so the layout remains intentional.

Available modules are Metric Strip, Hunt Brief, Top Picks, Pipeline Movement, Lane Strength, Salary Range, New Opportunities, Employer Scout, Surface Health, Next Actions, and Recent Activity.

### Charts

Charts are compact analytical instruments. Use them only for pipeline movement, score distribution, lane strength, salary range, new jobs over time, and surface yield. Avoid decorative area charts with no readable values.

Charts use the same semantic colors as the rest of the application, include direct labels or tooltips, and respond to selection by filtering the related table. Every chart has a table or textual equivalent.

### Scoring explanation

Every score must be explainable. The detail view shows the total, individual factors, bonuses, penalties, missing evidence, and the scoring profile version. A score changed by a later hunt should show the previous score and reason for the change.

Users can override priority without rewriting the computed score. A manual pin is visually separate from model confidence.

### Employer scout intelligence

Preserve Employer Scout as a first-class view. Records include employer name, region, why it matters, active openings, ATS or career surface, last checked time, growth or local context, and actionability.

Use three visual states:

- Actionable: amber left rule and an available opening
- Monitoring: neutral card with a next-check date
- Context only: reduced emphasis and an explicit Context Only label

Employer records can be watched, linked to discovered jobs, or excluded from future scans.

### Surface performance

Preserve the per-surface performance cards from the report. Each surface shows query count, result count, keeper count, duplicate count, error count, latency, last successful run, and a short diagnostic note.

The overview distinguishes a thin surface from a broken surface. Timeout, authentication failure, connector limitation, Chrome fallback, missing URLs, and duplicate-heavy results are separate states. Selecting a surface opens its queries and raw hunt log.

### Recommended next actions

Keep the ordered action list. Each recommendation has a reason, the affected jobs or employers, a due state, and an action button when the application can perform the step.

Recommendations may be completed, dismissed, or converted into a task. Completion is stored in the database so the list does not reset on every report refresh.

### Workflow statuses

The workflow is:

`New -> Interested -> Reviewing -> Applied -> Interviewing -> Passed`

Rejected and Archived are terminal side states and can be entered from any active state. Returning a role from a terminal state requires confirmation. Status history is never discarded.

### Activity feed

Activity Feed records hunts, imports, score changes, status changes, notes, posting updates, duplicate merges, and surface failures. Entries include timestamp, object, action, and source. Filters support jobs, employers, hunts, system activity, and user activity.

### Watchlist

Watchlist contains pinned jobs and watched employers. A watched job remains visible if the posting closes. Closed status and last-seen date must be explicit.

### Saved searches

A saved search stores the query, advanced filters, sort, visible columns, and optional notification rule. Running a saved search never mutates the underlying pipeline.

### Dialogs and destructive actions

Use dialogs for duplicate merges, permanent deletion, bulk status changes, and returning a role from a terminal state. Routine edits belong inline or in the detail panel.

Deletion is not the default dismissal behavior. Archive records unless the user explicitly chooses permanent deletion.

### Empty, loading, and error states

Loading states keep the table structure visible and use restrained skeleton rows. A running hunt shows surface progress and completed query counts.

Empty states say what is empty and provide the next useful action. Error states preserve any data already loaded, show the real error, identify the affected surface or query, and provide Retry or Open Log.

### Motion and feedback

Motion should make the desktop application feel finished without slowing down expert use.

- Hover and color transitions: 120 to 160 ms
- Panel expansion and mode changes: 180 to 240 ms
- Dialog entrance: 160 ms
- Toast entrance and exit: 180 ms
- Score or count updates: one restrained 240 ms emphasis pulse

Use ease-out for entrances and ease-in for exits. Respect reduced-motion settings. Never animate the whole table after a refresh. Changed rows receive a brief border or background emphasis while the user's position stays fixed.

Buttons show pressed state immediately. Database writes show a small local pending indicator, then resolve to saved or failed. Do not block the entire window for a single-row update.

### Menus, popovers, and toasts

Menus align to their trigger and keep common actions near the top. Popovers are used for filters, column controls, status changes, and quick notes. Side panels are used for sustained work. Dialogs are reserved for confirmation or tasks that cannot coexist with the current view.

Toasts report background results and reversible actions. They do not cover the command bar, selected row, or job panel controls. Repeated hunt events collapse into one progress toast instead of stacking.

### Theme and window behavior

The dark Career Vulture theme is the primary theme. A high-contrast mode may adjust surfaces and borders without changing semantic roles. Accent choice is not user-customizable because score and workflow colors have meaning.

The application supports maximize, restore, and practical narrow-window layouts. Below 1180 px the sidebar collapses automatically and Focus mode becomes an overlay panel. Below 900 px the metric strip wraps and low-priority table columns hide according to a documented order. The interface does not pretend a desktop database console is a phone app.

### Tooltips and shortcuts

Tooltips appear after 500 ms and never carry information required to operate the screen. Document these shortcuts in the application:

| Shortcut | Action |
| --- | --- |
| `Ctrl+K` | Focus global search |
| `/` | Focus report search when the pipeline is active |
| `J` / `K` | Move table selection down or up |
| `Enter` | Expand selected job |
| `O` | Open selected posting |
| `S` | Change selected status |
| `N` | Add note |
| `Esc` | Close panel or clear current transient action |

## Do's and Don'ts

- Do preserve the information density of the original hunt report.
- Do keep current counts, filters, status, sort, and selection tied to the database.
- Do make every score inspectable rather than presenting it as unexplained truth.
- Do preserve the executive summary, top picks, strong runners, full pipeline, employer scout, surface performance, and recommended actions.
- Do distinguish hunt health from job quality.
- Do keep primary actions labeled.
- Do make the application feel responsive through immediate feedback, stable layout, and short purposeful motion.
- Do preserve workspace, panel, column, filter, and density preferences.
- Do support Overview, Pipeline, and Focus modes from the same database state.
- Do use the vulture identity in the shell, app icon, loading state, and empty states.
- Do maintain WCAG AA text contrast and keyboard access.
- Don't turn the application into a loose grid of oversized SaaS cards.
- Don't use neon glow as the primary hierarchy mechanism.
- Don't hide core workflow actions in context menus.
- Don't confuse versatility with endless configuration or arbitrary dashboard widgets.
- Don't animate rows, charts, and panels at the same time.
- Don't reset the user's working context when switching views or refreshing data.
- Don't overwrite manual notes or statuses during a database refresh.
- Don't use color as the only status or score signal.
- Don't collapse the full pipeline into a report that cannot be edited.
- Don't add jokey carrion language to routine controls.
- Don't invent a new component style when a tokenized component already exists.

## Iconography

The kit includes named icons for the application shell, pipeline, workflow, filters, sources, and utilities. SVG is the source format. Icons inherit `currentColor`. Use muted steel for idle controls, carrion bone for high-emphasis controls, signal blue for active state, and semantic colors only when the icon carries actual status.

The Career Vulture emblem is not a replacement for the Hunt Report icon. The emblem identifies the product. The reticle icon identifies the hunt workflow.

## Data and Interaction Rules

The GUI reads and writes the live database. Refreshing data must preserve viewport, table sort, active filters, selected row, open detail panel, and unsaved text. Conflicts between a background hunt and a user edit require an explicit resolution state rather than silent last-write-wins behavior.

All list views need loading, empty, partial, stale, and error states. A surface failure does not invalidate the entire hunt report. Show the completed results and mark the affected surface.

Dates display in local time with the source timestamp available in a tooltip. Salary normalization never destroys the original text. External posting links open outside the application unless an embedded browser has been deliberately enabled.

Bulk actions always report the number of affected records before execution. Undo should be available for status changes, archive operations, watchlist changes, and duplicate merges where the database supports reversal.
