import { useState, type ReactNode } from 'react'
import { ActivityStrip } from '@/core/components/ActivityStrip'
import { BatchActionBar } from '@/core/components/BatchActionBar'
import { ChipFilterBar, type FilterChip } from '@/core/components/ChipFilterBar'
import { Composer, type ComposerMode } from '@/core/components/Composer'
import { Pill } from '@/core/components/DataSurfaces'
import { Input, RadioGroup, Textarea } from '@/core/components/FormControls'
import { InlineConfirm, InlineEditor, MessageRow } from '@/core/components/MessageRow'
import { SelectBox, type SelectBoxState } from '@/core/components/SelectBox'
import { StatusGlyph, type StatusKind } from '@/core/components/StatusGlyph'
import { Card, Well } from '@/core/components/Surface'
import { TextAction } from '@/core/components/TextAction'
import { ControlRow, WorkspaceSection } from '@/core/layout/Workspace'

const CHIPS = [
  { id: 'north', label: 'north', swatch: 'var(--cortex-project-myelindrite)', title: '4 online', counters: [{ text: '4 online', tone: 'ok' }, { text: '2 for you', tone: 'sodium' }] },
  { id: 'east', label: 'east', swatch: 'var(--cortex-project-cortex-axon)', counters: [{ text: '1 online', tone: 'ok' }, { text: '1 warning', tone: 'warning' }] },
  { id: 'south', label: 'south', swatch: 'var(--cortex-project-palimpsest)', counters: [{ text: '1 critical', tone: 'critical' }] },
  { id: 'west', label: 'west', swatch: 'var(--cortex-project-fallback)', counters: [{ text: 'idle', tone: 'quiet' }] },
] satisfies FilterChip[]

const BOX_STATES: readonly SelectBoxState[] = ['empty', 'staged', 'done']
const BOX_LABELS: Record<SelectBoxState, string> = {
  empty: 'Not selected. Click to select.',
  staged: 'Selected. Click to mark done.',
  done: 'Done. Click to clear.',
}
const NEXT_BOX: Record<SelectBoxState, SelectBoxState> = { empty: 'staged', staged: 'done', done: 'empty' }

const STATUSES: ReadonlyArray<{ kind: StatusKind; text: string }> = [
  { kind: 'working', text: 'working 4m' },
  { kind: 'reviewing', text: 'reviewing 2m' },
  { kind: 'stalling', text: 'stalling 2m' },
  { kind: 'stuck', text: 'stuck 13m' },
  { kind: 'idle', text: 'idle 11m' },
  { kind: 'unknown', text: 'no signal' },
]

const MODES: readonly ComposerMode[] = [
  { id: 'note', label: 'Note', needsTargets: true, sendLabel: 'Send note' },
  { id: 'post', label: 'Post', needsTargets: false, sendLabel: 'Post' },
]

const BODY = 'The backfill finished for 17,117 rows. The view now returns counts for legacy rows; 214 still have no receipt and stay marked unknown until the next sweep reaches them.'

function header(kind: ReactNode) {
  return <><span>north</span><span>sender-one</span><span>→</span><span>all</span>{kind}</>
}

function rowActions(expandLabel = 'expand') {
  return <><TextAction inline>{expandLabel}</TextAction><TextAction inline>respond</TextAction><TextAction inline tone="critical">delete</TextAction></>
}

export function BoardExamples() {
  const [chips, setChips] = useState(['north', 'east'])
  const [box, setBox] = useState<SelectBoxState>('empty')
  const [view, setView] = useState('stream')
  const [draft, setDraft] = useState(BODY)
  const [reason, setReason] = useState('')
  const [armed, setArmed] = useState(false)
  const [note, setNote] = useState('')
  const [mode, setMode] = useState('note')
  const [message, setMessage] = useState('')
  return (
    <>
      <WorkspaceSection title="Card and well" caption="Free-standing panels and the recessed surface inside them.">
        <ControlRow>
          <Card title="Card" actions={<TextAction>action</TextAction>} footer="Footer stays under the body">
            <p>A raised panel with a title, an actions slot and a footer.</p>
            <Well><p>Well: the recessed surface for inputs and action bars.</p></Well>
          </Card>
          <Card title="Accent" accent="var(--cortex-project-cortex-axon)"><p>An identity colour along the top edge.</p></Card>
        </ControlRow>
      </WorkspaceSection>

      <WorkspaceSection title="Chip filter bar" caption="Multi-select chips. The last selected chip cannot be turned off.">
        <ChipFilterBar aria-label="Example regions" chips={CHIPS} selected={chips} onChange={setChips} allLabel="All regions" />
        <RadioGroup segmented label="Example view" value={view} onValueChange={setView}
          options={[{ value: 'stream', label: 'Stream' }, { value: 'lanes', label: 'Lanes' }, { value: 'off', label: 'Unavailable', disabled: true }]} />
      </WorkspaceSection>

      <WorkspaceSection title="Select box, activity strip and status glyph">
        <ControlRow>
          {BOX_STATES.map((state) => <SelectBox key={state} state={state} labels={BOX_LABELS} onToggle={() => undefined} />)}
          <SelectBox state={box} labels={BOX_LABELS} onToggle={() => setBox(NEXT_BOX[box])} />
          <span>The last box is live: click it to step through empty, staged and done.</span>
        </ControlRow>
        <ControlRow>
          <ActivityStrip tone="active" label="Active in 10 of the last 12 minutes" values={[1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1]} />
          <ActivityStrip tone="muted" label="Active in 3 of the last 12 minutes" values={[1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0]} />
          <ActivityStrip tone="muted" label="No data for the last 12 minutes" values={[null, null, null, null, null, null, null, null, null, null, null, null]} />
          <ActivityStrip compact tone="active" label="Compact strip, active in 8 of the last 12 minutes" values={[0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0]} />
        </ControlRow>
        <ControlRow>{STATUSES.map((status) => <StatusGlyph key={status.kind} kind={status.kind} text={status.text} />)}</ControlRow>
      </WorkspaceSection>

      <WorkspaceSection title="Text actions and pills">
        <ControlRow>
          <TextAction>quiet</TextAction>
          <TextAction tone="bright">bright</TextAction>
          <TextAction tone="violet">violet</TextAction>
          <TextAction tone="attention" ground>3 skipped</TextAction>
          <TextAction tone="critical" ground>confirm reset?</TextAction>
          <TextAction disabled title="Nothing to act on">unavailable · 0</TextAction>
          <TextAction inline>inline</TextAction>
        </ControlRow>
        <ControlRow>
          <Pill>status</Pill><Pill tone="frost">proposal</Pill><Pill tone="ok">decision</Pill><Pill tone="warning">critique</Pill>
          <Pill tone="violet">steering</Pill><Pill tone="sodium">2 for you</Pill><Pill tone="critical">failed</Pill>
        </ControlRow>
      </WorkspaceSection>

      <WorkspaceSection title="Message row" caption="Names never shorten; the header wraps. Only the topic may ellipsize.">
        <MessageRow expanded={false} body={BODY} header={header(<Pill>status</Pill>)}
          headerEnd={<><span>● new</span><span>14:51</span></>}
          meta={<><span data-truncate>a long topic that ellipsizes when the row is narrow</span><span>unread by 3</span></>}
          select={<SelectBox state="empty" labels={BOX_LABELS} onToggle={() => undefined} />} actions={rowActions()} />
        <MessageRow expanded body={BODY} header={header(<Pill tone="frost">proposal</Pill>)} headerEnd={<span>14:53</span>}
          select={<SelectBox state="staged" labels={BOX_LABELS} onToggle={() => undefined} />} staged actions={rowActions('collapse')} />
        <MessageRow expanded={false} tone="attention" body={BODY} header={header(<Pill>question</Pill>)} headerEnd={<span>14:58</span>}
          meta={<span>▲ response requested</span>} actions={rowActions()} />
        <MessageRow expanded={false} tone="warning" body={BODY} header={header(<Pill tone="warning">critique</Pill>)} headerEnd={<span>14:55</span>} actions={rowActions()} />
        <MessageRow expanded={false} receded body={BODY} header={header(<Pill>status</Pill>)} headerEnd={<span>14:40</span>} actions={rowActions()} />
        <MessageRow expanded={false} receded sent body={BODY} header={header(<Pill>status</Pill>)} headerEnd={<span>14:31</span>}
          meta={<span>sent 14:57</span>} select={<SelectBox state="done" labels={BOX_LABELS} onToggle={() => undefined} />} actions={rowActions()} />
        <MessageRow expanded replaceBody body={BODY} header={header(<Pill tone="violet">steering</Pill>)} headerEnd={<span>15:05</span>} actions={rowActions()}>
          <InlineEditor value={draft} onChange={setDraft} reason={reason} onReason={setReason} onSave={() => setNote('Revision saved in this example only.')} onCancel={() => setDraft(BODY)} />
        </MessageRow>
        <MessageRow expanded={false} body={BODY} header={header(<Pill tone="violet">steering</Pill>)} headerEnd={<span>15:06</span>} actions={rowActions()}>
          <InlineConfirm tone="critical" question="delete permanently?" confirmLabel="Delete" reasonRequired reason={reason} onReason={setReason}
            onConfirm={() => setNote('Delete confirmed in this example only.')} onCancel={() => setReason('')} />
        </MessageRow>
        <MessageRow expanded={false} body={BODY} header={header(<Pill>status</Pill>)} headerEnd={<span>15:07</span>} actions={rowActions()}>
          <InlineConfirm tone="warning" question="release this task?" confirmLabel="Release" reasonRequired={false} reason={reason} onReason={setReason}
            onConfirm={() => setNote('Release confirmed in this example only.')} onCancel={() => setReason('')} />
        </MessageRow>
      </WorkspaceSection>

      <WorkspaceSection title="Batch action bar" caption="One primary action and its siblings, each with a count. A count of zero disables the action and keeps its tooltip.">
        <BatchActionBar aria-label="Example batch actions" note={note}
          primary={{ id: 'new', label: 'Copy new · 6', count: 6, title: 'Copy the unread rows', onRun: () => setNote('Copy new: 6 rows.') }}
          actions={[
            { id: 'unsent', label: 'unsent · 7', count: 7, title: 'Everything not yet sent', onRun: () => setNote('Unsent: 7 rows.') },
            { id: 'selected', label: 'selected · 0', count: 0, title: 'The ticked rows', onRun: () => undefined },
            { id: 'skipped', label: '2 skipped', count: 2, tone: 'attention', title: 'Never sent, but older than the last copy', onRun: () => setNote('Skipped: 2 rows.') },
          ]}
          picker={<><span>last</span><select aria-label="How many rows" defaultValue="10"><option>5</option><option>10</option><option>25</option></select><TextAction tone="violet">copy</TextAction></>}
          housekeeping={[
            { id: 'read', label: 'mark read · 6', count: 6, title: 'Advance the read cursor', onRun: () => setNote('Marked 6 read.') },
            { id: 'reset', label: 'reset sent · 4', count: 4, title: 'Clear every sent marker', armed, armedLabel: 'confirm reset?',
              onRun: () => { setArmed(!armed); if (armed) setNote('Sent markers cleared in this example only.') } },
          ]}
          legend={<><span>□ unsent</span><span>■ staged</span><span>✓ sent</span></>} />
      </WorkspaceSection>

      <WorkspaceSection title="Composer" caption="The first mode needs a target; the second posts without one.">
        <Composer modes={MODES} mode={mode} onMode={setMode} emptyTargetsText="select a target first"
          targets={mode === 'post' ? [{ label: 'north thread', color: 'var(--cortex-project-myelindrite)' }] : []}
          canSend={mode === 'post' && message.trim() !== ''} blockedReason="Choose a target and write a message" onSend={() => setMessage('')}>
          {mode === 'post'
            ? <Textarea compact aria-label="Message" placeholder="Post to the thread" value={message} onChange={(event) => setMessage(event.target.value)} />
            : <Input aria-label="Note" placeholder="A note for the selected targets" value={message} onChange={(event) => setMessage(event.target.value)} />}
        </Composer>
      </WorkspaceSection>
    </>
  )
}
