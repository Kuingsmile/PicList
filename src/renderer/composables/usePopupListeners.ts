import { onDeactivated, type Ref, watch } from 'vue'

export function usePopupListeners(
  open: Ref<boolean>,
  trigger: Readonly<Ref<HTMLElement | null>>,
  panel: Readonly<Ref<HTMLElement | null>>,
  close: () => void,
  reposition: () => void,
) {
  watch(
    open,
    (visible, _, onCleanup) => {
      if (!visible) return
      const controller = new AbortController()
      const { signal } = controller
      function dismissOutside(event: Event) {
        const target = event.target
        if (target instanceof Node && !panel.value?.contains(target) && !trigger.value?.contains(target)) close()
      }
      document.addEventListener('pointerdown', dismissOutside, { capture: true, signal })
      document.addEventListener('click', dismissOutside, { capture: true, signal })
      document.addEventListener('focusin', dismissOutside, { signal })
      window.addEventListener('blur', () => close(), { signal })
      window.addEventListener('resize', reposition, { signal })
      window.addEventListener('scroll', reposition, { capture: true, passive: true, signal })
      onCleanup(() => controller.abort())
    },
    { flush: 'sync' },
  )
  onDeactivated(close)
}
