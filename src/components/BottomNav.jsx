import { useEffect, useState } from 'react'
import { Home, BookOpen, Plus, Trophy, Lightbulb } from 'lucide-react'
import { go } from '../lib/router.js'

const TABS = [
  { key: 'home', label: 'Home', icon: Home, to: '/' },
  { key: 'quizzes', label: 'Quizzes', icon: BookOpen, to: '/library/start' },
  { key: 'create', label: 'Create', icon: Plus, to: '/create' },
  { key: 'results', label: 'Results', icon: Trophy, to: '/results' },
  { key: 'guide', label: 'Guide', icon: Lightbulb, to: '/guide' }
]

export function tabFor(section) {
  if (section === 'library' || section === 'edit') return 'quizzes'
  if (section === 'create' || section === 'import') return 'create'
  if (section === 'results' || section === 'certificate') return 'results'
  if (section === 'guide') return 'guide'
  return 'home'
}

export default function BottomNav({ active, hidden }) {
  const [typing, setTyping] = useState(false)

  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)').matches
    if (!coarse) return undefined
    const isField = (t) =>
      !!t && !!t.matches && t.matches('textarea, input:not([type="radio"]):not([type="checkbox"]):not([type="file"])')
    const on = (e) => { if (isField(e.target)) setTyping(true) }
    const off = () => setTyping(false)
    document.addEventListener('focusin', on)
    document.addEventListener('focusout', off)
    return () => {
      document.removeEventListener('focusin', on)
      document.removeEventListener('focusout', off)
    }
  }, [])

  const away = hidden || typing
  return (
    <nav className={'bnav' + (away ? ' hidden' : '')} aria-label="Main" aria-hidden={away}>
      <div className="bnav-inner">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className="bnav-item"
            tabIndex={away ? -1 : 0}
            aria-current={active === t.key ? 'page' : undefined}
            onClick={() => go(t.to)}
          >
            <t.icon size={22} aria-hidden="true" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}
