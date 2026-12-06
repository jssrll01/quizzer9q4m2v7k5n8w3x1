/* Deterrents only. None of this can stop a determined person from
   opening developer tools or reading the page source. */

function editable(target) {
  const el = target && (target.nodeType === 1 ? target : target.parentElement)
  return !!el && !!el.closest && !!el.closest('input, textarea, [contenteditable="true"]')
}

const DEV_LETTERS = ['KeyI', 'KeyJ', 'KeyC', 'KeyK', 'KeyE', 'KeyM']
const ZOOM_KEYS = ['Equal', 'Minus', 'Digit0', 'NumpadAdd', 'NumpadSubtract', 'Numpad0']

export function enableProtection() {
  const cap = { capture: true }
  const stop = (e) => e.preventDefault()
  const stopUnlessEditable = (e) => {
    if (!editable(e.target)) e.preventDefault()
  }

  document.addEventListener(
    'contextmenu',
    (e) => {
      // Keep the touch paste menu usable inside input fields
      if (editable(e.target) && window.matchMedia('(pointer: coarse)').matches) return
      e.preventDefault()
    },
    cap
  )
  document.addEventListener('selectstart', stopUnlessEditable, cap)
  document.addEventListener('dragstart', stopUnlessEditable, cap)
  document.addEventListener('copy', stopUnlessEditable, cap)
  document.addEventListener('cut', stopUnlessEditable, cap)

  document.addEventListener(
    'keydown',
    (e) => {
      const k = e.code
      const mod = e.ctrlKey || e.metaKey
      const blocked =
        k === 'F12' ||
        (mod && e.shiftKey && DEV_LETTERS.includes(k)) ||
        (mod && (k === 'KeyU' || k === 'KeyS')) ||
        (e.metaKey && e.altKey && ['KeyI', 'KeyJ', 'KeyC', 'KeyU'].includes(k)) ||
        (mod && ZOOM_KEYS.includes(k))
      if (blocked) {
        e.preventDefault()
        e.stopPropagation()
      }
    },
    cap
  )

  // Zoom blocking
  const noZoom = { passive: false }
  window.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault() }, noZoom)
  window.addEventListener('touchstart', (e) => { if (e.touches.length > 1) e.preventDefault() }, noZoom)
  window.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault() }, noZoom)
  ;['gesturestart', 'gesturechange', 'gestureend'].forEach((name) =>
    document.addEventListener(name, stop, noZoom)
  )
}
