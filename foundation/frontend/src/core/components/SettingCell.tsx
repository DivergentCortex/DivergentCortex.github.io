import type { FormEvent, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import type { SurfaceTone } from './DataSurfaces'
import './DataSurfaces.css'
import './SettingCell.css'

/** A titled run of related setting cells. The tone and icon mark the group's title, and the tone edges every cell in it. */
export function SettingGroup({ title, icon: Icon, tone = 'quiet', children }: { title: string; icon: LucideIcon; tone?: SurfaceTone; children: ReactNode }) {
  return <section className={`cortex-setting-group cortex-tone--${tone}`} aria-label={title}>
    <h3 className="cortex-setting-group__title"><Icon aria-hidden="true" />{title}</h3>
    <div className="cortex-setting-group__cells">{children}</div>
  </section>
}

interface SettingCellProps {
  /** The setting's name, printed once in the one label treatment. */
  label: string
  /** Heading level of the label: 4 inside a SettingGroup, 3 otherwise. */
  headingLevel?: 3 | 4
  /** Set while the typed value differs from the saved one: the cell turns amber until it is saved or discarded. */
  changed?: boolean
  /** Where the value comes from and its state chip, in that order. */
  status?: ReactNode
  /** What the setting does, and any note that belongs to it. Takes the spare height so every control lines up across a row. */
  note?: ReactNode
  /** The input, toggle or selector. */
  control?: ReactNode
  /** Use default value, Reset and Save, in that order. */
  actions?: ReactNode
  /** Set for an editable setting: the cell then is the form that saves it. */
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void
}

/** One setting laid out the same way everywhere: label, status, note, control, actions. */
export function SettingCell({ label, headingLevel = 3, changed = false, status, note, control, actions, onSubmit }: SettingCellProps) {
  const Heading = headingLevel === 4 ? 'h4' : 'h3'
  const parts = <>
    <Heading className="cortex-setting-cell__label">{label}</Heading>
    {status && <div className="cortex-setting-cell__status">{status}</div>}
    <div className="cortex-setting-cell__note">{note}</div>
    {control && <div className="cortex-setting-cell__control">{control}</div>}
    {actions && <div className="cortex-setting-cell__actions">{actions}</div>}
  </>
  return onSubmit
    ? <form className="cortex-setting-cell" data-changed={changed || undefined} onSubmit={onSubmit}>{parts}</form>
    : <article className="cortex-setting-cell" data-changed={changed || undefined}>{parts}</article>
}
