import { Play, Plus, Upload, Download, BookOpen, Layers, Trophy, Target, Wifi, WifiOff, Smartphone, HardDrive, ShieldCheck, Info, Lightbulb, ArrowRight } from 'lucide-react'
import { go } from '../lib/router.js'
import { useInstall } from '../lib/pwa.js'
import { PASS_MARK } from '../lib/quizFormat.js'
import { APP_VERSION, getStats, fmtBytes, isStandalone, useOnline, useOfflineReady } from '../lib/sysinfo.js'
import { Button } from '../components/ui.jsx'
import CapIcon from '../components/CapIcon.jsx'

const TILES = [
  { icon: Play, title: 'Start', desc: 'Take a quiz', to: '/library/start' },
  { icon: Plus, title: 'Create', desc: 'Build your own', to: '/create' },
  { icon: Upload, title: 'Import', desc: 'From a .json file', to: '/import' },
  { icon: Download, title: 'Export', desc: 'Save as .json', to: '/library/export' }
]

const STEPS = [
  ['Add a quiz', 'Create one question by question, or import a .json file.'],
  ['Start the quiz', 'Answer one question at a time. You can go back and change answers.'],
  ['Aim for ' + PASS_MARK + '%', 'Reach the pass mark and the result shows PASSED.'],
  ['Review and certify', 'Check every explanation, then download your certificate as PNG or JPG.']
]

export default function Home() {
  const s = getStats()
  const online = useOnline()
  const offlineReady = useOfflineReady()
  const { canInstall, install, ios } = useInstall()
  const installed = isStandalone()

  const stats = [
    [BookOpen, 'Quizzes', s.quizzes],
    [Layers, 'Questions', s.questions],
    [Trophy, 'Attempts', s.attempts],
    [Target, 'Best score', s.best === null ? '-' : s.best + '%']
  ]

  const rows = [
    [Info, 'App version', 'QUIZX ' + APP_VERSION],
    [Target, 'Pass mark', PASS_MARK + '% or higher'],
    [online ? Wifi : WifiOff, 'Connection', online ? 'Online' : 'Offline'],
    [ShieldCheck, 'Offline mode', offlineReady ? 'Ready' : 'Not cached yet'],
    [Smartphone, 'Running as', installed ? 'Installed app' : 'Browser tab'],
    [HardDrive, 'Storage used', fmtBytes(s.bytes)]
  ]

  return (
    <div className="stack" style={{ gap: 20 }}>
      <section className="card hero-card rise">
        <div className="hero">
          <div className="logo">
            <CapIcon size={36} color="#ffffff" />
          </div>
          <div>
            <h1>Welcome to QUIZX</h1>
            <p>Drill, review and pass with {PASS_MARK}% or more.</p>
          </div>
        </div>
        <div className="row">
          <Button variant="light" icon={Play} onClick={() => go('/library/start')}>Start a quiz</Button>
          {!installed && canInstall && (
            <Button variant="glass" icon={Smartphone} onClick={install}>Install app</Button>
          )}
        </div>
        {!installed && !canInstall && ios && (
          <p className="small">To install on iPhone or iPad: tap Share, then Add to Home Screen.</p>
        )}
      </section>

      <section className="stats rise" style={{ '--i': 1 }}>
        {stats.map(([Icon, label, value]) => (
          <div className="card stat" key={label}>
            <span className="stat-top"><Icon size={16} aria-hidden="true" />{label}</span>
            <span className="stat-num">{value}</span>
          </div>
        ))}
      </section>

      <section className="stack rise" style={{ '--i': 2 }}>
        <h2>Quick actions</h2>
        <div className="tiles">
          {TILES.map((t) => (
            <button key={t.to} type="button" className="card tile" onClick={() => go(t.to)}>
              <span className="action-icon"><t.icon size={22} aria-hidden="true" /></span>
              <span className="action-text">
                <strong>{t.title}</strong>
                <small>{t.desc}</small>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="card stack rise" style={{ '--i': 3 }}>
        <div className="sec-title">
          <h2>How it works</h2>
          <Button size="sm" variant="soft" icon={ArrowRight} onClick={() => go('/guide')}>Full guide</Button>
        </div>
        <ol className="steps">
          {STEPS.map(([title, text], n) => (
            <li className="step" key={title}>
              <span className="step-n">{n + 1}</span>
              <div>
                <strong>{title}</strong>
                <p className="muted small">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="card stack rise" style={{ '--i': 4 }}>
        <h2>System information</h2>
        <ul className="sys">
          {rows.map(([Icon, label, value]) => (
            <li className="sys-row" key={label}>
              <span className="sys-ic"><Icon size={18} aria-hidden="true" /></span>
              <span className="grow">{label}</span>
              <strong>{value}</strong>
            </li>
          ))}
        </ul>
      </section>

      <section className="card stack rise" style={{ '--i': 5 }}>
        <div className="row" style={{ gap: 8 }}>
          <Lightbulb size={20} aria-hidden="true" />
          <h2>Good to know</h2>
        </div>
        <ul className="stack muted small" style={{ gap: 8 }}>
          <li>Everything is stored on this device only. Export your quizzes now and then as a backup.</li>
          <li>Clearing browser data also clears your quizzes and results.</li>
          <li>Certificates are issued only for results of {PASS_MARK}% or higher.</li>
          <li>Once the app has loaded online, it keeps working without internet.</li>
        </ul>
      </section>
    </div>
  )
}
