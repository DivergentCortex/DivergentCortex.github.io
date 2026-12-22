import { useState, type ReactNode } from 'react'
import { FileCog, HelpCircle, Package, UserCheck, type LucideIcon } from 'lucide-react'
import { Button } from '@/core/components/Button'
import { IconBadge, type SurfaceTone } from '@/core/components/DataSurfaces'
import { HelpButton } from '@/core/components/CardButtons'
import { Dialog, DialogBody } from '@/core/components/Dialog'
import { ErrorNotice } from '@/core/components/ErrorNotice'
import { ControlRow } from '@/core/layout/Workspace'
import { Status } from '../library/WorkspaceParts'
import type { SettingsSave } from './useSettingsSave'

const ORIGINS: Record<string, { label: string; icon: LucideIcon; tone: SurfaceTone }> = {
  default: { label: 'Built-in default', icon: Package, tone: 'quiet' },
  config: { label: 'From config/settings.json', icon: FileCog, tone: 'violet' },
  override: { label: 'Saved by you', icon: UserCheck, tone: 'frost' },
}

export function Origin({ value }: { value: string | undefined }) {
  const origin = value ? ORIGINS[value] : undefined
  if (!origin) return <IconBadge icon={HelpCircle} tone="warning">{value ?? 'Origin not reported'}</IconBadge>
  return <IconBadge icon={origin.icon} tone={origin.tone}>{origin.label}</IconBadge>
}

export function SectionHelp({ subject, children }: { subject: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return <>
    <HelpButton subject={subject} onClick={() => setOpen(true)} />
    <Dialog open={open} onClose={() => setOpen(false)} title={subject} focusPanel>
      <DialogBody>{children}</DialogBody>
    </Dialog>
  </>
}

export function SaveBar({ label, dirty, blocked, save, onSave, onDiscard, children }: {
  label: string
  dirty: boolean
  blocked?: string | null
  save: SettingsSave
  onSave: () => void
  onDiscard: () => void
  children?: ReactNode
}) {
  return <>
    <ControlRow>
      <Button compact disabled={!dirty || Boolean(blocked)} pending={save.isPending} onClick={onSave}>Save {label}</Button>
      <Button compact variant="quiet" disabled={!dirty || save.isPending} onClick={() => { onDiscard(); save.reset() }}>Discard changes</Button>
      {children}
      {dirty
        ? <Status tone="warning">Unsaved changes</Status>
        : save.isSuccess && <Status tone="good">Saved. Applies at the next safe boundary.</Status>}
    </ControlRow>
    {dirty && blocked && <div role="alert"><Status tone="warning">{blocked}</Status></div>}
    {save.isError && <ErrorNotice title={'The ' + label + ' were not saved'} detail={save.error.message} />}
  </>
}
