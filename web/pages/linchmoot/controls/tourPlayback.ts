import walkthrough from '../config/walkthrough.json'

/** One thing the tour does for the visitor: the control it points at, and the action it performs there. */
export interface TourStepPlan {
  target: HTMLElement
  run: () => void
}

function visible(element: HTMLElement) {
  if (!element.getClientRects().length || element.closest('[hidden]')) return false
  // Radix hides body siblings from assistive technology while a modal is open.
  // The separate, visible tour transport still owns its scripted playback actions.
  return Boolean(element.closest('[data-tour-layer]')) || !element.closest('[aria-hidden="true"]')
}

function usable(element: HTMLElement | null | undefined): element is HTMLElement {
  return !!element && visible(element) && !element.matches(':disabled, [aria-disabled="true"]')
}

function press(element: HTMLElement): TourStepPlan {
  return { target: element, run: () => element.click() }
}

/** Works out what the tour does next on the real page, or null when the control it needs is not ready yet. */
export function planTourStep(orientation: number | null, selector: string, handoffProject: string, revising = false, navigation = false): TourStepPlan | null {
  if (navigation) {
    const target = document.querySelector<HTMLElement>(selector)
    return usable(target) ? press(target) : null
  }
  const dialogs = [...document.querySelectorAll<HTMLElement>('[role="dialog"]')].filter(visible)
  const root = dialogs.at(-1) ?? document.body
  const guide = document.querySelector('[data-tour-layer]')
  const button = (label: string, scope: ParentNode = root) =>
    Array.from(scope.querySelectorAll<HTMLButtonElement>('button')).find(item => visible(item) && item.textContent?.trim() === label)

  // These introductory readings advance through the tour controls, never through
  // an unrelated button in the application modal.
  if (orientation !== null && [1, 2].includes(orientation)) {
    const advance = guide && Array.from(guide.querySelectorAll<HTMLButtonElement>('button'))
      .find(item => usable(item) && item.textContent?.trim() === 'Next')
    return advance && usable(advance) ? press(advance) : null
  }

  const select = document.querySelector<HTMLElement>('[role="listbox"]')
  if (select && visible(select)) {
    const option = [...select.querySelectorAll<HTMLElement>('[role="option"]')]
      .find(item => item.textContent?.trim() === handoffProject)
    if (!option) return null
    return { target: option, run: () => option.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })) }
  }
  if (orientation === 6) {
    const done = root.querySelector<HTMLElement>('[data-tour-skill-done]')
    if (done) return usable(done) ? press(done) : null
    const invoke = button('Invoke skill')
    if (usable(invoke)) return press(invoke)
    const skill = [...root.querySelectorAll<HTMLButtonElement>('.cortex-choice-tile')]
      .find(item => item.querySelector('.cortex-choice-tile__name')?.textContent?.trim() === walkthrough.skill_id)
    return usable(skill) && skill.getAttribute('aria-pressed') !== 'true' ? press(skill) : null
  }
  if (orientation === 8) {
    const field = root.querySelector<HTMLTextAreaElement>('textarea')
    if (!field) {
      const done = root.querySelector<HTMLElement>('[data-tour-whisper-done]')
      return usable(done) ? press(done) : null
    }
    if (!field.value) {
      return {
        target: field,
        run: () => {
          Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set?.call(field, walkthrough.whisper_note)
          field.dispatchEvent(new Event('input', { bubbles: true }))
        },
      }
    }
    const send = button('Send message')
    return usable(send) ? press(send) : null
  }
  const compose = root.querySelector<HTMLElement>('[aria-label="Destination"]')
  if (compose && visible(compose)) {
    if (compose.textContent?.trim() === handoffProject) {
      const review = button('Review message')
      return usable(review) ? press(review) : null
    }
    return {
      target: compose,
      run: () => {
        compose.focus()
        compose.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
      },
    }
  }
  for (const label of ['Post message', 'Save revision', 'Done']) {
    const found = button(label)
    if (usable(found)) return press(found)
  }
  if (guide) {
    for (const label of ['Next', ...Object.values(walkthrough.labels)]) {
      const found = button(label, guide)
      if (usable(found)) return press(found)
    }
  }
  // Only the beat that revises the specification opens the revision dialog; other task beats leave it closed.
  const revise = revising ? button('Revise specification') : undefined
  if (usable(revise)) return press(revise)
  const target = root.querySelector<HTMLElement>(selector)
  return target?.matches('button:not([aria-expanded="true"]), input[type="checkbox"]:not(:checked)') && usable(target) ? press(target) : null
}
