import { useEffect, useState } from 'react'
import { CircleCheck, CircleX, Trophy, RotateCcw, Trash2, ChevronRight, Home as HomeIcon, FileQuestion, Award } from 'lucide-react'
import { Button, Badge, PageHeader, ProgressBar, Modal, EmptyState } from '../components/ui.jsx'
import { getAttempts, getAttempt, getQuiz, clearAttempts } from '../lib/storage.js'
import { PASS_MARK } from '../lib/quizFormat.js'
import { go } from '../lib/router.js'

const fmt = (iso) => new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
const letter = (i) => String.fromCharCode(65 + i)

export default function Results({ attemptId }) {
  return attemptId ? <Detail id={attemptId} /> : <History />
}

function History() {
  const [list, setList] = useState(getAttempts)
  const [confirm, setConfirm] = useState(false)

  function wipe() {
    try {
      clearAttempts()
    } catch {
      /* ignore */
    }
    setList(getAttempts())
    setConfirm(false)
  }

  return (
    <div className="stack">
      <PageHeader
        title="Results"
        subtitle="Your past attempts"
        back="/"
        actions={list.length > 0 && <Button size="sm" variant="ghost" icon={Trash2} onClick={() => setConfirm(true)}>Clear</Button>}
      />

      {list.length === 0 ? (
        <EmptyState icon={Trophy} title="No attempts yet" text="Finish a quiz and your result will show up here.">
          <Button onClick={() => go('/library/start')}>Start a quiz</Button>
        </EmptyState>
      ) : (
        list.map((a, n) => (
          <button key={a.id} type="button" className="card attempt rise" style={{ '--i': Math.min(n, 8) }} onClick={() => go('/results/' + a.id)}>
            <div className="grow stack" style={{ gap: 4 }}>
              <h3>{a.quizTitle}</h3>
              <span className="muted small">{fmt(a.date)}</span>
              <span className="small">{a.correct} / {a.total} correct - {a.percentage}%</span>
            </div>
            <Badge tone={a.passed ? 'success' : 'danger'}>{a.passed ? 'PASSED' : 'FAILED'}</Badge>
            <ChevronRight size={18} aria-hidden="true" className="muted" />
          </button>
        ))
      )}

      <Modal
        open={confirm}
        title="Clear all results?"
        onClose={() => setConfirm(false)}
        actions={
          <>
            <Button variant="ghost" onClick={() => setConfirm(false)}>Cancel</Button>
            <Button variant="danger" icon={Trash2} onClick={wipe}>Clear</Button>
          </>
        }
      >
        Your attempt history will be permanently removed from this device.
      </Modal>
    </div>
  )
}

function Detail({ id }) {
  const attempt = getAttempt(id)
  if (!attempt) {
    return (
      <EmptyState icon={FileQuestion} title="Result not found" text="It may have been cleared.">
        <Button onClick={() => go('/results')}>All results</Button>
      </EmptyState>
    )
  }
  const canRetake = !!getQuiz(attempt.quizId)
  const tone = attempt.passed ? 'success' : 'danger'

  return (
    <div className="stack">
      <PageHeader title="Result" subtitle={attempt.quizTitle} back="/results" />

      <section className="card summary">
        <Badge tone={tone} icon={attempt.passed ? CircleCheck : CircleX}>
          {attempt.passed ? 'PASSED' : 'FAILED'}
        </Badge>
        <div className="score-big"><CountUp value={attempt.percentage} />%</div>
        <p>{attempt.correct} of {attempt.total} correct</p>
        <ProgressBar value={attempt.percentage / 100} mark={PASS_MARK / 100} tone={tone} />
        <p className="muted small">Pass mark: {PASS_MARK}% - {fmt(attempt.date)}</p>
        {attempt.passed && (
          <Button icon={Award} onClick={() => go('/certificate/' + attempt.id)}>
            {attempt.certName ? 'View certificate' : 'Get certificate'}
          </Button>
        )}
      </section>

      <div className="row rise" style={{ '--i': 1 }}>
        {canRetake && <Button icon={RotateCcw} onClick={() => go('/take/' + attempt.quizId)}>Retake</Button>}
        <Button variant="ghost" icon={Trophy} onClick={() => go('/results')}>All results</Button>
        <Button variant="ghost" icon={HomeIcon} onClick={() => go('/')}>Home</Button>
      </div>

      <h2>Review</h2>
      {attempt.questions.map((q, n) => {
        const a = attempt.answers[n]
        const ok = a === q.correctIndex
        return (
          <article key={q.id || n} className="card stack rise" style={{ '--i': Math.min(n, 6) }}>
            <div className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
              {ok ? (
                <CircleCheck size={22} color="var(--success)" aria-label="Correct" style={{ flex: 'none' }} />
              ) : (
                <CircleX size={22} color="var(--danger)" aria-label="Incorrect" style={{ flex: 'none' }} />
              )}
              <p className="q-text">{n + 1}. {q.question}</p>
            </div>
            <div className="stack" style={{ gap: 8 }}>
              {q.options.map((o, k) => {
                const isCorrect = k === q.correctIndex
                const isWrongPick = k === a && !ok
                return (
                  <div key={k} className={'review-opt' + (isCorrect ? ' correct' : '') + (isWrongPick ? ' wrong' : '')}>
                    <span className="option-key">{letter(k)}</span>
                    <span>{o}</span>
                    {isCorrect && <span className="tag" style={{ color: 'var(--success)' }}>Correct{a === k ? ' (yours)' : ''}</span>}
                    {isWrongPick && <span className="tag" style={{ color: 'var(--danger)' }}>Your answer</span>}
                  </div>
                )
              })}
            </div>
            {a === null && <p className="muted small">You did not answer this question.</p>}
            {q.explanation && (
              <div className="explain">
                <strong>Explanation: </strong>
                {q.explanation}
              </div>
            )}
          </article>
        )
      })}
    </div>
  )
}

function CountUp({ value }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(value)
      return undefined
    }
    let raf
    const t0 = performance.now()
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / 900)
      setN(value * (1 - Math.pow(1 - p, 3)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value])
  return <>{Number.isInteger(value) ? Math.round(n) : n.toFixed(1)}</>
}
