/** One thing the tour does for the visitor: the control it points at, and the action it performs there. */
export interface TourStepPlan {
  target: HTMLElement
  run: () => void
}

function visible(element: HTMLElement) {
  return element.getClientRects().length > 0 && !element.closest('[hidden], [aria-hidden="true"]')
}

function usable(element: HTMLElement | null | undefined): element is HTMLElement {
  return !!element && visible(element) && !element.matches(':disabled, [aria-disabled="true"]')
}

function press(element: HTMLElement): TourStepPlan {
  return { target: element, run: () => element.click() }
}

/** Works out what the tour does next on the real page, or null when the control it needs is not ready yet. */
export function planTourStep(orientation: number | null, selector: string, handoffProject: string): TourStepPlan | null {
  const dialogs = [...document.querySelectorAll<HTMLElement>('[role="dialog"]')].filter(visible)
  const root = dialogs.at(-1) ?? document.body
  const guide = root.querySelector('[data-tour-layer]')
  const button = (label: string, scope: ParentNode = root) =>
    Array.from(scope.querySelectorAll<HTMLButtonElement>('button')).find(item => visible(item) && item.textContent?.trim() === label)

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
    const summarize = button('Summarize handoff')
    return usable(summarize) ? press(summarize) : null
  }
  if (orientation === 8) {
    const field = root.querySelector<HTMLTextAreaElement>('textarea')
    if (!field) {
      const done = button('Done')
      return usable(done) ? press(done) : null
    }
    if (!field.value) {
      return {
        target: field,
        run: () => {
          Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set?.call(field, 'Please send a short summary of the current handoff.')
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
    for (const label of ['Next', 'Show Threads', 'Forward findings', 'Verify task #3140', 'Return to analysis', 'Finish tour']) {
      const found = button(label, guide)
      if (usable(found)) return press(found)
    }
  }
  const revise = button('Revise specification')
  if (usable(revise)) return press(revise)
  const target = root.querySelector<HTMLElement>(selector)
  return target?.matches('button:not([aria-expanded="true"]), input[type="checkbox"]:not(:checked)') && usable(target) ? press(target) : null
}
