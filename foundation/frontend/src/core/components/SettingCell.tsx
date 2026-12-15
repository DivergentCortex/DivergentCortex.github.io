import type { FormEvent, ReactNode } from 'react'
import './SettingCell.css'

interface SettingCellProps {
  /** The setting's name, printed once in the one label treatment. */
  label: string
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
export function SettingCell({ label, status, note, control, actions, onSubmit }: SettingCellProps) {
  const parts = <>
    <h3 className="cortex-setting-cell__label">{label}</h3>
    {status && <div className="cortex-setting-cell__status">{status}</div>}
    <div className="cortex-setting-cell__note">{note}</div>
    {control && <div className="cortex-setting-cell__control">{control}</div>}
    {actions && <div className="cortex-setting-cell__actions">{actions}</div>}
  </>
  return onSubmit
    ? <form className="cortex-setting-cell" onSubmit={onSubmit}>{parts}</form>
    : <article className="cortex-setting-cell">{parts}</article>
}
