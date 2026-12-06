import { useEffect, useRef, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { go } from '../lib/router.js'

export function Button({ variant = 'primary', size, icon: Icon, children, className = '', ...rest }) {
  const cls = ['btn', 'btn-' + variant, size === 'sm' ? 'btn-sm' : '', className].join(' ')
  return (
    <button type="button" className={cls} {...rest}>
      {Icon && <Icon size={size === 'sm' ? 16 : 18} aria-hidden="true" />}
      <span>{children}</span>
    </button>
  )
}

export function IconButton({ icon: Icon, label, ...rest }) {
  return (
    <button type="button" className="icon-btn" aria-label={label} title={label} {...rest}>
      <Icon size={18} aria-hidden="true" />
    </button>
  )
}

export function PageHeader({ title, subtitle, back, actions }) {
  return (
    <header className="page-head rise">
      {back && <IconButton icon={ArrowLeft} label="Back" onClick={() => go(back)} />}
      <div className="grow">
        <h1>{title}</h1>
        {subtitle && <p className="muted small">{subtitle}</p>}
      </div>
      {actions}
    </header>
  )
}

export function Badge({ tone, icon: Icon, children }) {
  return (
    <span className={'badge' + (tone ? ' badge-' + tone : '')}>
      {Icon && <Icon size={14} aria-hidden="true" />}
      {children}
    </span>
  )
}

export function ProgressBar({ value, mark, tone }) {
  const v = Math.max(0, Math.min(1, value))
  const [shown, setShown] = useState(0)

  useEffect(() => {
    const t = setTimeout(() => setShown(v), 60)
    return () => clearTimeout(t)
  }, [v])

  return (
    <div className="progress-wrap">
      <div
        className="progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(v * 100)}
      >
        <div className={'progress-fill ' + (tone || '')} style={{ transform: 'scaleX(' + shown + ')' }} />
      </div>
      {mark !== undefined && <div className="progress-mark" style={{ left: mark * 100 + '%' }} />}
    </div>
  )
}

export function EmptyState({ icon: Icon, title, text, children }) {
  return (
    <div className="card empty rise">
      <div className="empty-icon">
        <Icon size={28} aria-hidden="true" />
      </div>
      <h2>{title}</h2>
      {text && <p className="muted">{text}</p>}
      {children && <div className="row" style={{ justifyContent: 'center' }}>{children}</div>}
    </div>
  )
}

export function Modal({ open, title, children, actions, onClose }) {
  const [mounted, setMounted] = useState(open)
  const [closing, setClosing] = useState(false)
  const snap = useRef({ title, children, actions })
  if (open) snap.current = { title, children, actions }
  const view = snap.current

  useEffect(() => {
    if (open) {
      setMounted(true)
      setClosing(false)
      return undefined
    }
    if (!mounted) return undefined
    setClosing(true)
    const t = setTimeout(() => {
      setMounted(false)
      setClosing(false)
    }, 180)
    return () => clearTimeout(t)
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!mounted) return null
  return (
    <div className={'overlay' + (closing ? ' closing' : '')} onClick={onClose}>
      <div
        className={'modal' + (closing ? ' closing' : '')}
        role="dialog"
        aria-modal="true"
        aria-label={view.title}
        onClick={(e) => e.stopPropagation()}
      >
        <h2>{view.title}</h2>
        <div className="muted">{view.children}</div>
        <div className="row modal-actions">{view.actions}</div>
      </div>
    </div>
  )
}
