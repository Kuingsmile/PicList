/** Move within a horizontal group while leaving Tab and modified shortcuts to the browser. */
export function moveHorizontalFocus(event: KeyboardEvent, selector: string) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
  const group = event.currentTarget as HTMLElement
  const controls = Array.from(group.querySelectorAll<HTMLElement>(selector))
  const index = controls.indexOf(event.target as HTMLElement)
  if (index < 0) return
  const last = controls.length - 1
  const next = {
    ArrowLeft: index === 0 ? last : index - 1,
    ArrowRight: index === last ? 0 : index + 1,
    Home: 0,
    End: last,
  }[event.key]!
  event.preventDefault()
  controls[next].focus()
  return controls[next]
}
