import { useState } from 'react'
import { Send, Save, Trash2 } from '@/core/components/icons'
import { Button } from '@/core/components/Button'
import { Input, Select, Textarea, Toggle } from '@/core/components/FormControls'
import { ControlRow, Field, WorkspaceSection } from '@/core/layout/Workspace'

const OPTIONS = [
  { value: 'near', label: 'Near space' },
  { value: 'far', label: 'Far space' },
  { value: 'unavailable', label: 'Unavailable', disabled: true },
]

export function ControlsExample() {
  const [draft, setDraft] = useState('')
  const [notice, setNotice] = useState('Local examples only. No operational action is sent.')
  return (
    <>
      <WorkspaceSection title="Controls" surface="contained">
        <ControlRow>
          <Button onClick={() => setNotice('Primary action activated.')}><Save aria-hidden="true" />Save</Button>
          <Button variant="consequential" onClick={() => setNotice('Consequential action activated. No data published.')}><Send aria-hidden="true" />Publish example</Button>
          <Button variant="destructive" onClick={() => setNotice('Destructive style activated. Nothing deleted.')}><Trash2 aria-hidden="true" />Delete example</Button>
          <Button variant="quiet" onClick={() => setNotice('Quiet action activated.')}>Inspect</Button>
          <Button compact onClick={() => setNotice('Compact action activated.')}>Compact</Button>
          <Button disabled>Unavailable</Button>
          <Button pending>Saving</Button>
        </ControlRow>
        <Field label="Project name" htmlFor="example-name"><Input id="example-name" placeholder="Enter a name" /></Field>
        <Field label="Invalid example" htmlFor="example-invalid"><Input id="example-invalid" aria-invalid="true" aria-describedby="example-invalid-note" defaultValue="Unavailable name" /></Field>
        <p id="example-invalid-note">This name is unavailable. Choose another name.</p>
        <Field label="Disabled input" htmlFor="example-disabled"><Input id="example-disabled" disabled value="Read only while unavailable" readOnly /></Field>
        <Field label="Location"><Select label="Location" options={OPTIONS} defaultValue="near" /></Field>
        <Select label="Disabled location" options={OPTIONS} defaultValue="near" disabled />
        <ControlRow><Toggle label="Enabled example" defaultChecked /><Toggle label="Off example" /><Toggle label="Disabled toggle" disabled /></ControlRow>
        <p role="status">{notice}</p>
      </WorkspaceSection>
      <WorkspaceSection title="Inset composer" surface="contained">
        <label htmlFor="example-draft">Message</label>
        <Textarea id="example-draft" placeholder="Write a message..." value={draft} onChange={(event) => setDraft(event.target.value)}
          toolbar={<><Button compact onClick={() => setNotice('Draft saved locally for this mounted example.')}>Save draft</Button><Button variant="quiet" compact onClick={() => setDraft('')}>Clear draft</Button></>} />
        <Textarea aria-label="Disabled message" disabled defaultValue="Unavailable composer" />
        <Textarea aria-label="Invalid message" aria-invalid="true" defaultValue="Invalid example" />
      </WorkspaceSection>
    </>
  )
}
