import { useId, type ComponentProps, type ReactNode } from 'react'
import { RadioGroup as RadioPrimitive, Select as SelectPrimitive, Switch as SwitchPrimitive } from 'radix-ui'
import { Check, ChevronDown } from 'lucide-react'
import './FormControls.css'

type PendingField = { pending?: boolean; compact?: boolean }

export function Input({ pending = false, compact = false, className = '', ...props }: ComponentProps<'input'> & PendingField) {
  return <input {...props} data-slot="input" data-compact={compact || undefined}
    disabled={pending || props.disabled} aria-busy={pending || props['aria-busy']}
    readOnly={props.readOnly} className={`cortex-input ${className}`} />
}

export function Textarea({ toolbar, pending = false, compact = false, className = '', ...props }: ComponentProps<'textarea'> & PendingField & { toolbar?: ReactNode }) {
  return (
    <div className="cortex-composer" data-disabled={props.disabled || undefined} data-compact={compact || undefined}
      data-invalid={props['aria-invalid'] || undefined} aria-busy={pending || undefined}>
      <textarea {...props} data-slot="textarea" aria-busy={pending || props['aria-busy']}
        readOnly={pending || props.readOnly} className={`cortex-textarea ${className}`} />
      {toolbar && <div className="cortex-composer__toolbar">{toolbar}</div>}
    </div>
  )
}

export interface ControlOption {
  value: string
  label: string
  disabled?: boolean
}

interface SelectProps extends ComponentProps<typeof SelectPrimitive.Root> {
  label: string
  options: readonly ControlOption[]
  placeholder?: string
  pending?: boolean
  compact?: boolean
  fitTrigger?: boolean
  id?: string
  'aria-invalid'?: ComponentProps<'button'>['aria-invalid']
  'aria-describedby'?: string
}

export function Select({ label, options, placeholder = 'Select', pending = false, compact = false, fitTrigger = false,
  id, 'aria-invalid': invalid, 'aria-describedby': describedBy, ...props }: SelectProps) {
  const current = props.value ?? props.defaultValue
  const selected = current !== undefined ? options.find((option) => option.value === current) : undefined
  return (
    <SelectPrimitive.Root {...props} disabled={props.disabled || pending}>
      <SelectPrimitive.Trigger id={id} className="cortex-select" aria-label={label}
        aria-invalid={invalid} aria-describedby={describedBy} aria-busy={pending || undefined} data-compact={compact || undefined}>
        <SelectPrimitive.Value placeholder={placeholder}>{selected?.label}</SelectPrimitive.Value>
        <SelectPrimitive.Icon><ChevronDown aria-hidden="true" /></SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content className="cortex-select__menu" data-fit-trigger={fitTrigger || undefined} position="popper" sideOffset={4}>
          <SelectPrimitive.Viewport>
            {options.map((option) => (
              <SelectPrimitive.Item key={option.value} value={option.value} disabled={option.disabled} className="cortex-select__item">
                <SelectPrimitive.ItemText title={fitTrigger ? option.label : undefined}>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator><Check aria-hidden="true" /></SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}

export function Toggle({ label, className = '', ...props }: ComponentProps<typeof SwitchPrimitive.Root> & { label: string }) {
  return (
    <label className="cortex-toggle-label">
      <SwitchPrimitive.Root {...props} className={`cortex-toggle ${className}`} aria-label={props['aria-label'] ?? label}>
        <SwitchPrimitive.Thumb className="cortex-toggle__thumb" />
      </SwitchPrimitive.Root>
      <span>{label}</span>
    </label>
  )
}

export function Checkbox({ label, ...props }: Omit<ComponentProps<'input'>, 'type'> & { label: string }) {
  return <label className="cortex-choice"><Input {...props} type="checkbox" /><span>{label}</span></label>
}

export function RadioGroup({ label, options, segmented = false, className = '', ...props }:
  ComponentProps<typeof RadioPrimitive.Root> & { label: string; options: readonly ControlOption[]; segmented?: boolean }) {
  const id = useId()
  return (
    <RadioPrimitive.Root {...props} aria-label={label} data-segmented={segmented || undefined} className={`cortex-radio-group ${className}`}>
      {options.map((option) => (
        <label key={option.value} className="cortex-choice" htmlFor={id + option.value}>
          <RadioPrimitive.Item id={id + option.value} value={option.value} disabled={option.disabled} className="cortex-radio">
            <RadioPrimitive.Indicator className="cortex-radio__indicator" />
          </RadioPrimitive.Item>
          <span>{option.label}</span>
        </label>
      ))}
    </RadioPrimitive.Root>
  )
}

export function Combobox({ label, options, ...props }: Omit<ComponentProps<typeof Input>, 'list'> & { label: string; options: readonly ControlOption[] }) {
  const id = useId()
  return (
    <>
      <Input {...props} aria-label={props['aria-label'] ?? label} list={id} />
      <datalist id={id}>{options.map((option) => <option key={option.value} value={option.value} label={option.label} disabled={option.disabled} />)}</datalist>
    </>
  )
}

export function InputGroup({ leading, actions, children, className = '', ...props }: ComponentProps<'div'> & { leading?: ReactNode; actions?: ReactNode }) {
  return (
    <div {...props} className={`cortex-input-group ${className}`}>
      {leading && <span className="cortex-input-group__leading">{leading}</span>}
      {children}
      {actions && <div className="cortex-input-group__actions">{actions}</div>}
    </div>
  )
}

export function ActionToolbar({ label, children, className = '', ...props }: ComponentProps<'div'> & { label: string }) {
  return <div {...props} role="group" aria-label={label} className={`cortex-action-toolbar ${className}`}>{children}</div>
}
