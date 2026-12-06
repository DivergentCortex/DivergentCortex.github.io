import type { ReactNode } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { Button } from './Button'
import { RecessedWell } from './RecessedWell'
import './FormControls.css'

interface MenuAction {
  id: string
  label: string
  detail?: string
  disabled?: boolean
  onSelect: () => void
}

interface MenuGroup {
  id: string
  label: string
  actions: readonly MenuAction[]
  disabled?: boolean
}

function MenuItem({ action }: { action: MenuAction }) {
  return <DropdownMenu.Item className="cortex-action-menu__item" disabled={action.disabled} onSelect={action.onSelect} textValue={action.label}>
    <span>{action.label}</span>{action.detail && <RecessedWell className="cortex-action-menu__detail">{action.detail}</RecessedWell>}
  </DropdownMenu.Item>
}

export function ActionMenu({ label, icon, actions }: { label: string; icon?: ReactNode; actions: readonly (MenuAction | MenuGroup)[] }) {
  return <DropdownMenu.Root>
    <DropdownMenu.Trigger asChild>
      <Button variant="secondary" size="small">{icon}{label}<ChevronDown size={12} aria-hidden /></Button>
    </DropdownMenu.Trigger>
    <DropdownMenu.Portal>
      <DropdownMenu.Content className="cortex-select__menu cortex-action-menu" align="end" sideOffset={4} aria-label={label}>
        {actions.map(action => 'actions' in action ? <DropdownMenu.Sub key={action.id}>
          <DropdownMenu.SubTrigger className="cortex-action-menu__item" disabled={action.disabled}>
            {action.label}<ChevronRight size={12} aria-hidden />
          </DropdownMenu.SubTrigger>
          <DropdownMenu.Portal>
            <DropdownMenu.SubContent className="cortex-select__menu cortex-action-menu" sideOffset={4}>
              {action.actions.map(item => <MenuItem key={item.id} action={item} />)}
            </DropdownMenu.SubContent>
          </DropdownMenu.Portal>
        </DropdownMenu.Sub> : <MenuItem key={action.id} action={action} />)}
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  </DropdownMenu.Root>
}
