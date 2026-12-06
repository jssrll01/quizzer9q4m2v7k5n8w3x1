import { forwardRef } from 'react'
import { Check } from 'lucide-react'
import CapIcon from './CapIcon.jsx'
import { CERT_W, CERT_H } from '../lib/certificate.js'
import { PASS_MARK } from '../lib/quizFormat.js'

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })

function Corner({ pos }) {
  const rot = { tl: 0, tr: 90, br: 180, bl: 270 }[pos]
  const place = {
    tl: { top: 58, left: 58 },
    tr: { top: 58, right: 58 },
    br: { bottom: 58, right: 58 },
    bl: { bottom: 58, left: 58 }
  }[pos]
  return (
    <svg
      className="cert-corner"
      width="90"
      height="90"
      viewBox="0 0 90 90"
      style={{ ...place, transform: 'rotate(' + rot + 'deg)' }}
      aria-hidden="true"
    >
      <path d="M2 88 V2 H88" fill="none" stroke="#b8923a" strokeWidth="5" />
      <path d="M14 88 V14 H88" fill="none" stroke="#b8923a" strokeWidth="2" />
      <circle cx="14" cy="14" r="6" fill="#b8923a" />
    </svg>
  )
}

function Seal() {
  return (
    <svg width="170" height="190" viewBox="0 0 170 190" aria-hidden="true">
      <polygon points="52,120 28,184 62,168 76,186 92,126" fill="#1f2a5a" />
      <polygon points="118,120 142,184 108,168 94,186 78,126" fill="#2f3d7d" />
      <circle cx="85" cy="85" r="78" fill="#b8923a" />
      <circle cx="85" cy="85" r="66" fill="none" stroke="#fbf8ef" strokeWidth="3" />
      <circle cx="85" cy="85" r="58" fill="#c9a24a" />
      <CapIcon size={96} color="#ffffff" x={37} y={37} />
    </svg>
  )
}

const Certificate = forwardRef(function Certificate(
  { name, certId, quizTitle, date, correct, total, percentage },
  ref
) {
  const nameSize = name.length <= 22 ? 96 : name.length <= 34 ? 72 : 54
  const titleSize = quizTitle.length <= 40 ? 48 : quizTitle.length <= 70 ? 38 : 30
  const facts = [
    ['Date', fmtDate(date)],
    ['Score', correct + ' / ' + total],
    ['Percentage', percentage + '%'],
    ['Questions', String(total)]
  ]

  return (
    <div className="cert" ref={ref} style={{ width: CERT_W, height: CERT_H }}>
      <div className="cert-frame-a" />
      <div className="cert-frame-b" />
      <Corner pos="tl" />
      <Corner pos="tr" />
      <Corner pos="br" />
      <Corner pos="bl" />

      <div className="cert-body">
        <div className="cert-brand">
          <span className="cert-logo">
            <CapIcon size={46} color="#ffffff" />
          </span>
          <span className="cert-brand-name">QUIZX</span>
        </div>

        <div className="cert-title">Certificate of Achievement</div>
        <div className="cert-rule"><span /><i /><span /></div>

        <p className="cert-lead">This is to certify that</p>
        <p className="cert-name" style={{ fontSize: nameSize }}>{name}</p>
        <p className="cert-lead">has successfully passed the quiz</p>
        <p className="cert-quiz" style={{ fontSize: titleSize }}>{quizTitle}</p>

        <div className="cert-facts">
          {facts.map(([label, value]) => (
            <div className="cert-fact" key={label}>
              <span className="cert-label">{label}</span>
              <span className="cert-value">{value}</span>
            </div>
          ))}
        </div>

        <div className="cert-status">
          <Check size={30} strokeWidth={3} aria-hidden="true" />
          PASSED
        </div>

        <div className="cert-foot">
          <div className="cert-foot-col">
            <span className="cert-label">Certificate ID</span>
            <span className="cert-id">{certId}</span>
          </div>
          <Seal />
          <div className="cert-foot-col right">
            <span className="cert-label">Pass mark</span>
            <span className="cert-id">{PASS_MARK}% or higher</span>
          </div>
        </div>
      </div>
    </div>
  )
})

export default Certificate
