import { useCallback, useMemo, type CSSProperties } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { Button } from './Button'
import { RecessedWell } from './RecessedWell'
import './FormControls.css'
import './CheckboxFilterMenu.css'

export interface FilterMenuOption {
  id: string
  label: string
  detail?: string
  swatch?: string
}

export interface CheckboxFilterMenuProps {
  /** Accessible group label for the trigger button and menu content. */
  label: string
  /** Current selection summary printed inside the trigger button. */
  summary: string
  options: readonly FilterMenuOption[]
  selected: readonly string[]
  onChange: (selected: string[]) => void
  allLabel?: string
  noneLabel?: string
  emptyLabel?: string
  disabled?: boolean
}

/** Multi-select checkbox menu built on Radix DropdownMenu with explicit All and None actions. */
export function CheckboxFilterMenu({
  label,
  summary,
  options,
  selected,
  onChange,
  allLabel = 'All',
  noneLabel = 'None',
  emptyLabel = 'No options',
  disabled = false,
}: CheckboxFilterMenuProps) {
  const selectedSet = useMemo(() => new Set(selected), [selected])

  const handleToggle = useCallback((id: string, checked: boolean) => {
    const next = new Set(selectedSet)
    if (checked) next.add(id)
    else next.delete(id)
    onChange(options.map((option) => option.id).filter((optionId) => next.has(optionId)))
  }, [onChange, options, selectedSet])

  const selectAll = useCallback(() => {
    onChange(options.map((option) => option.id))
  }, [onChange, options])

  const clearAll = useCallback(() => {
    onChange([])
  }, [onChange])

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        {/* The accessible name carries the visible summary, so voice control can speak what is printed. */}
        <Button variant="secondary" size="small" disabled={disabled} aria-label={`${label}: ${summary}`}>
          <span>{summary}</span>
          <ChevronDown size={12} aria-hidden />
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className="cortex-select__menu cortex-action-menu cortex-filter-menu" align="start" sideOffset={4} aria-label={label}>
          <div className="cortex-filter-menu__actions">
            <Button compact variant="quiet" disabled={options.length === 0 || selectedSet.size === options.length} onClick={selectAll}>
              {allLabel}
            </Button>
            <Button compact variant="quiet" disabled={options.length === 0 || selectedSet.size === 0} onClick={clearAll}>
              {noneLabel}
            </Button>
          </div>
          <div className="cortex-filter-menu__list">
            {options.length === 0 ? (
              <p className="cortex-filter-menu__empty">{emptyLabel}</p>
            ) : options.map((option) => {
              const checked = selectedSet.has(option.id)
              return (
                <DropdownMenu.CheckboxItem
                  key={option.id}
                  className="cortex-action-menu__item cortex-filter-menu__item"
                  checked={checked}
                  onCheckedChange={(next) => handleToggle(option.id, next === true)}
                  onSelect={(event) => event.preventDefault()}
                  textValue={option.label}
                >
                  <span className="cortex-filter-menu__box" aria-hidden>
                    {checked && <Check size={12} />}
                  </span>
                  {option.swatch && (
                    <span
                      className="cortex-filter-menu__swatch"
                      style={{ '--filter-swatch': option.swatch } as CSSProperties}
                      aria-hidden
                    />
                  )}
                  <span className="cortex-filter-menu__label">{option.label}</span>
                  {option.detail && <RecessedWell className="cortex-action-menu__detail">{option.detail}</RecessedWell>}
                </DropdownMenu.CheckboxItem>
              )
            })}
          </div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
