import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Download, Award, Pencil, FileQuestion } from 'lucide-react'
import { Button, PageHeader, EmptyState } from '../components/ui.jsx'
import Certificate from '../components/Certificate.jsx'
import { getAttempt, updateAttempt } from '../lib/storage.js'
import { CERT_W, CERT_H, newCertId, exportCertificate } from '../lib/certificate.js'
import { slug } from '../lib/download.js'
import { go } from '../lib/router.js'

export default function CertificatePage({ attemptId }) {
  const [attempt, setAttempt] = useState(() => getAttempt(attemptId))
  const [name, setName] = useState(() => (attempt && attempt.certName) || '')
  const [editing, setEditing] = useState(() => !(attempt && attempt.certName))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [menu, setMenu] = useState(false)
  const [scale, setScale] = useState(0.3)
  const frameRef = useRef(null)
  const certRef = useRef(null)

  useLayoutEffect(() => {
    const el = frameRef.current
    if (!el) return undefined
    const measure = () => setScale(el.clientWidth / CERT_W)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [editing])

  useEffect(() => {
    if (!menu) return undefined
    const close = () => setMenu(false)
    window.addEventListener('pointerdown', close)
    return () => window.removeEventListener('pointerdown', close)
  }, [menu])

  if (!attempt) {
    return (
      <EmptyState icon={FileQuestion} title="Result not found" text="It may have been cleared.">
        <Button onClick={() => go('/results')}>All results</Button>
      </EmptyState>
    )
  }
  if (!attempt.passed) {
    return (
      <EmptyState icon={Award} title="No certificate for this attempt" text="Certificates are issued for scores of 85% or higher.">
        <Button onClick={() => go('/results/' + attempt.id)}>Back to result</Button>
      </EmptyState>
    )
  }

  function generate() {
    const clean = name.trim().replace(/\s+/g, ' ')
    if (clean.length < 2) return setError('Enter the student name (at least 2 characters).')
    try {
      const saved = updateAttempt(attempt.id, {
        certName: clean,
        certId: attempt.certId || newCertId(new Date(attempt.date))
      })
      if (!saved) return setError('This result no longer exists.')
      setAttempt(saved)
      setName(clean)
      setEditing(false)
      setError('')
    } catch (e) {
      setError(e.message)
    }
  }

  async function download(format) {
    setMenu(false)
    setBusy(true)
    setError('')
    try {
      await exportCertificate(certRef.current, format, 'quizx-certificate-' + slug(attempt.certName))
    } catch {
      setError('Export failed. Try again, or pick the other format.')
    }
    setBusy(false)
  }

  return (
    <div className="stack">
      <PageHeader title="Certificate" subtitle={attempt.quizTitle} back={'/results/' + attempt.id} />

      {editing ? (
        <section className="card stack rise">
          <h2>Student name</h2>
          <p className="muted small">This name is printed on the certificate.</p>
          <label className="field">
            Full name
            <input
              className="input"
              value={name}
              maxLength={60}
              autoFocus
              placeholder="e.g. Amina Okafor"
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') generate() }}
            />
          </label>
          {error && <p className="msg msg-error">{error}</p>}
          <div className="row">
            <Button icon={Award} onClick={generate}>Generate certificate</Button>
            {attempt.certName && (
              <Button variant="ghost" onClick={() => { setEditing(false); setName(attempt.certName); setError('') }}>
                Cancel
              </Button>
            )}
          </div>
        </section>
      ) : (
        <>
          <div className="cert-preview rise" ref={frameRef} style={{ height: CERT_H * scale }}>
            <div className="cert-stage" style={{ transform: 'scale(' + scale + ')' }}>
              <Certificate
                ref={certRef}
                name={attempt.certName}
                certId={attempt.certId}
                quizTitle={attempt.quizTitle}
                date={attempt.date}
                correct={attempt.correct}
                total={attempt.total}
                percentage={attempt.percentage}
              />
            </div>
          </div>

          {error && <p className="msg msg-error">{error}</p>}

          <div className="row">
            <div className="menu-wrap" onPointerDown={(e) => e.stopPropagation()}>
              <Button icon={Download} disabled={busy} onClick={() => setMenu((m) => !m)}>
                {busy ? 'Exporting...' : 'Download as'}
              </Button>
              {menu && (
                <div className="menu" role="menu">
                  <button type="button" role="menuitem" className="menu-item" onClick={() => download('png')}>
                    <strong>PNG image</strong>
                    <small>Best quality</small>
                  </button>
                  <button type="button" role="menuitem" className="menu-item" onClick={() => download('jpg')}>
                    <strong>JPG image</strong>
                    <small>Smaller file</small>
                  </button>
                </div>
              )}
            </div>
            <Button variant="ghost" icon={Pencil} onClick={() => { setEditing(true); setError('') }}>
              Change name
            </Button>
          </div>
          <p className="muted small">Certificate ID: {attempt.certId}. Exports are 3200 x 2262 pixels.</p>
        </>
      )}
    </div>
  )
}
