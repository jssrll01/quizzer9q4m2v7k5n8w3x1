import { useEffect, useState } from 'react'

let deferred = null
const listeners = new Set()
const notify = () => listeners.forEach((fn) => fn())

export function initInstallCapture() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    notify()
  })
}

export function registerSW() {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => {
        const track = (w) =>
          w.addEventListener('statechange', () => {
            if (w.state === 'installed' && navigator.serviceWorker.controller) {
              waitingSW = w
              pingUpd()
            }
          })
        if (reg.waiting && navigator.serviceWorker.controller) {
          waitingSW = reg.waiting
          pingUpd()
        }
        reg.addEventListener('updatefound', () => {
          if (reg.installing) track(reg.installing)
        })
        setInterval(() => reg.update().catch(() => {}), 3600000)
      })
      .catch(() => {})
  })
}

const standalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true

export function useInstall() {
  const [, force] = useState(0)
  useEffect(() => {
    const fn = () => force((n) => n + 1)
    listeners.add(fn)
    return () => listeners.delete(fn)
  }, [])

  return {
    canInstall: !!deferred,
    installed: standalone(),
    ios: /iphone|ipad|ipod/i.test(navigator.userAgent),
    install: async () => {
      if (!deferred) return
      deferred.prompt()
      try {
        await deferred.userChoice
      } catch {
        /* ignore */
      }
      deferred = null
      notify()
    }
  }
}

let waitingSW = null
const upd = new Set()
const pingUpd = () => upd.forEach((fn) => fn())

export function useUpdate() {
  const [, force] = useState(0)
  useEffect(() => {
    const fn = () => force((n) => n + 1)
    upd.add(fn)
    return () => upd.delete(fn)
  }, [])
  return {
    ready: !!waitingSW,
    apply: () => {
      if (!waitingSW) return
      navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true })
      waitingSW.postMessage({ type: 'SKIP_WAITING' })
    }
  }
}
