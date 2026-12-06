import { useEffect, useState } from 'react'
import { getQuizzes, getAttempts } from './storage.js'

export const APP_VERSION = '1.0.0'

export function storageUsed() {
  let n = 0
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k && k.indexOf('quizx:') === 0) n += (k.length + (localStorage.getItem(k) || '').length) * 2
    }
  } catch {
    /* ignore */
  }
  return n
}

export function fmtBytes(b) {
  if (b < 1024) return b + ' B'
  if (b < 1048576) return (b / 1024).toFixed(1) + ' KB'
  return (b / 1048576).toFixed(2) + ' MB'
}

export function getStats() {
  const quizzes = getQuizzes()
  const attempts = getAttempts()
  return {
    quizzes: quizzes.length,
    questions: quizzes.reduce((s, q) => s + q.questions.length, 0),
    attempts: attempts.length,
    passed: attempts.filter((a) => a.passed).length,
    best: attempts.length ? Math.max(...attempts.map((a) => a.percentage)) : null,
    bytes: storageUsed()
  }
}

export function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
}

export function useOnline() {
  const [on, setOn] = useState(navigator.onLine)
  useEffect(() => {
    const up = () => setOn(true)
    const down = () => setOn(false)
    window.addEventListener('online', up)
    window.addEventListener('offline', down)
    return () => {
      window.removeEventListener('online', up)
      window.removeEventListener('offline', down)
    }
  }, [])
  return on
}

export function useOfflineReady() {
  const has = 'serviceWorker' in navigator
  const [ready, setReady] = useState(() => has && !!navigator.serviceWorker.controller)
  useEffect(() => {
    if (!has) return undefined
    const check = () => setReady(!!navigator.serviceWorker.controller)
    navigator.serviceWorker.addEventListener('controllerchange', check)
    navigator.serviceWorker.ready.then(check).catch(() => {})
    return () => navigator.serviceWorker.removeEventListener('controllerchange', check)
  }, [has])
  return ready
}
