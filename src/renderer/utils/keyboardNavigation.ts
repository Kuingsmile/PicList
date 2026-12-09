/** Move within a horizontal group while leaving Tab and modified shortcuts to the browser. */
export function moveHorizontalFocus(event: KeyboardEvent, selector: string) {
  return moveFocus(event, selector, 'ArrowLeft', 'ArrowRight')
}

export function moveVerticalFocus(event: KeyboardEvent, selector: string) {
  return moveFocus(event, selector, 'ArrowUp', 'ArrowDown')
}

function moveFocus(event: KeyboardEvent, selector: string, previousKey: string, nextKey: string) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (![previousKey, nextKey, 'Home', 'End'].includes(event.key)) return
  const group = event.currentTarget as HTMLElement
  const controls = Array.from(group.querySelectorAll<HTMLElement>(selector))
  const index = controls.indexOf(event.target as HTMLElement)
  if (index < 0) return
  const last = controls.length - 1
  const next = {
    [previousKey]: index === 0 ? last : index - 1,
    [nextKey]: index === last ? 0 : index + 1,
    Home: 0,
    End: last,
  }[event.key]!
  event.preventDefault()
  controls[next].focus()
  return controls[next]
}
