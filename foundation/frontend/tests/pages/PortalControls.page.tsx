import { useState } from 'react'
import { Button, type ButtonProps } from '../../src/core/components/Button'
import { ActionToolbar, Checkbox, Combobox, Input, InputGroup, RadioGroup, Select, Textarea, Toggle } from '../../src/core/components/FormControls'
import { ControlRow, Field, Workspace, WorkspaceSection } from '../../src/core/layout/Workspace'
import { Search, Send, Save } from 'lucide-react'

const variants: NonNullable<ButtonProps['variant']>[] = ['primary', 'secondary', 'quiet', 'ghost', 'consequential', 'destructive']
const options = [
  { value: 'draft', label: 'Draft' },
  { value: 'ready', label: 'Ready' },
  { value: 'unavailable', label: 'Unavailable', disabled: true },
]

/** Local interactions mounted only by the existing disposable browser harness. */
export default function PortalControlsFixture() {
  const [notice, setNotice] = useState('Local controls. No operational action is sent.')
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState('')
  return (
    <Workspace title="Foundation interactive controls" description="One shared basalt material. Violet interaction, consequential Sodium and destructive Critical retain their meanings.">
      <WorkspaceSection title="Button family" wide>
        {variants.map(variant => <div key={variant}>
          <h3>{variant}</h3>
          <ControlRow>
            <Button variant={variant} data-test={'button-' + variant} onClick={() => setNotice(variant + ' activated locally.')}>Action</Button>
            <Button variant={variant} size="small">Small</Button>
            <Button variant={variant} size="large">Large</Button>
            <Button variant={variant} compact>Compact</Button>
            <Button variant={variant} iconOnly aria-label={variant + ' save'}><Save aria-hidden="true" /></Button>
            <Button variant={variant} disabled>Disabled</Button>
            <Button variant={variant} pending>Working</Button>
          </ControlRow>
        </div>)}
      </WorkspaceSection>
      <WorkspaceSection title="Complete form" surface="contained">
        <form onSubmit={event => { event.preventDefault(); setNotice('Form accepted locally.'); }}>
          <Field label="Project" htmlFor="portal-project"><Input id="portal-project" name="project" required autoComplete="off" placeholder="Project name" /></Field>
          <Field label="Search" htmlFor="portal-search">
            <InputGroup leading={<Search aria-hidden="true" />} actions={<Button variant="ghost" compact onClick={() => setQuery('')}>Clear</Button>}>
              <Input id="portal-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search projects" />
            </InputGroup>
          </Field>
          <Field label="Numeric capacity" htmlFor="portal-capacity"><Input id="portal-capacity" type="number" min="1" max="10" defaultValue="4" compact /></Field>
          <Field label="Location"><Select label="Project location" name="location" options={options} defaultValue="draft" /></Field>
          <Field label="Editable location"><Combobox label="Editable location" options={options} placeholder="Choose or enter a location" /></Field>
          <Field label="Read-only value" htmlFor="portal-readonly"><Input id="portal-readonly" readOnly value="Stored value" /></Field>
          <Field label="Disabled value" htmlFor="portal-disabled"><Input id="portal-disabled" disabled defaultValue="Unavailable" /></Field>
          <Field label="Loading value" htmlFor="portal-pending"><Input id="portal-pending" pending defaultValue="Loading configuration" /></Field>
          <Field label="Validation example" htmlFor="portal-invalid"><Input id="portal-invalid" aria-invalid="true" aria-describedby="portal-error" defaultValue="Unavailable name" /></Field>
          <p id="portal-error">Choose a different name. This name is unavailable.</p>
          <Checkbox label="Keep local draft" name="retain" defaultChecked />
          <Checkbox label="Unavailable checkbox" disabled />
          <RadioGroup label="Delivery" name="delivery" options={options} defaultValue="draft" />
          <RadioGroup label="Mode" name="mode" options={options} defaultValue="draft" segmented />
          <ControlRow><Toggle label="Notifications" defaultChecked /><Toggle label="Unavailable notifications" disabled /></ControlRow>
          <Field label="Intensity" htmlFor="portal-range"><Input id="portal-range" type="range" min="0" max="100" defaultValue="40" /></Field>
          <ActionToolbar label="Form actions"><Button type="submit">Save configuration</Button><Button type="reset" variant="quiet">Reset</Button></ActionToolbar>
        </form>
      </WorkspaceSection>
      <WorkspaceSection title="Steering composer" surface="contained">
        <form onSubmit={event => { event.preventDefault(); setNotice(draft); setDraft(''); }}>
          <label htmlFor="portal-draft">Message</label>
          <Textarea id="portal-draft" required placeholder="Write steering instructions" value={draft} onChange={event => setDraft(event.target.value)}
            toolbar={<><ActionToolbar label="Message actions"><Input type="file" compact multiple aria-label="Attach files" /></ActionToolbar>
              <Button type="submit" compact><Send aria-hidden="true" />Send</Button></>} />
        </form>
        <label htmlFor="portal-disabled-draft">Unavailable composer</label>
        <Textarea id="portal-disabled-draft" disabled defaultValue="Unavailable message" />
        <label htmlFor="portal-readonly-draft">Read-only composer</label>
        <Textarea id="portal-readonly-draft" readOnly defaultValue="Saved instructions" compact />
        <label htmlFor="portal-pending-draft">Loading composer</label>
        <Textarea id="portal-pending-draft" pending defaultValue="Sending instructions" compact />
        <label htmlFor="portal-invalid-draft">Invalid composer</label>
        <Textarea id="portal-invalid-draft" aria-invalid="true" aria-describedby="portal-draft-error" defaultValue="Invalid example" compact />
        <p id="portal-draft-error">Message cannot be accepted in this example state.</p>
      </WorkspaceSection>
      <WorkspaceSection title="Local outcome" wide><p role="status" id="portal-notice">{notice}</p></WorkspaceSection>
    </Workspace>
  )
}
