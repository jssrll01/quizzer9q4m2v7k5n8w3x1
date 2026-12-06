import { useState } from 'react'
import { ChevronLeft, ChevronRight, Check, X, FileQuestion } from 'lucide-react'
import { Button, IconButton, PageHeader, ProgressBar, Modal, EmptyState } from '../components/ui.jsx'
import { getQuiz, addAttempt } from '../lib/storage.js'
import { PASS_MARK } from '../lib/quizFormat.js'
import { go } from '../lib/router.js'

export default function Take({ quizId }) {
  const [quiz] = useState(() => getQuiz(quizId))
  const [i, setI] = useState(0)
  const [dir, setDir] = useState('next')
  const [answers, setAnswers] = useState(() => (quiz ? quiz.questions.map(() => null) : []))
  const [confirmSubmit, setConfirmSubmit] = useState(false)
  const [quit, setQuit] = useState(false)
  const [saveError, setSaveError] = useState('')

  if (!quiz || quiz.questions.length === 0) {
    return (
      <EmptyState icon={FileQuestion} title="Quiz not found" text="It may have been deleted or has no questions.">
        <Button onClick={() => go('/library/start')}>Back to library</Button>
      </EmptyState>
    )
  }

  const total = quiz.questions.length
  const q = quiz.questions[i]
  const answered = answers.filter((a) => a !== null).length
  const unanswered = total - answered

  const select = (k) => setAnswers((a) => a.map((v, n) => (n === i ? k : v)))
  const step = (d) => {
    setDir(d > 0 ? 'next' : 'prev')
    setI((x) => x + d)
  }

  function submit() {
    const correct = quiz.questions.reduce((s, qq, n) => s + (answers[n] === qq.correctIndex ? 1 : 0), 0)
    const pct = (correct / total) * 100
    try {
      const attempt = addAttempt({
        quizId: quiz.id,
        quizTitle: quiz.title,
        total,
        correct,
        percentage: Math.round(pct * 10) / 10,
        passed: pct >= PASS_MARK,
        answers,
        questions: quiz.questions
      })
      go('/results/' + attempt.id)
    } catch (e) {
      setConfirmSubmit(false)
      setSaveError(e.message)
    }
  }

  function onSubmitClick() {
    if (unanswered > 0) setConfirmSubmit(true)
    else submit()
  }

  return (
    <div className="stack">
      <PageHeader
        title={quiz.title}
        subtitle={answered + ' of ' + total + ' answered'}
        actions={<IconButton icon={X} label="Quit quiz" onClick={() => setQuit(true)} />}
      />

      <div className="stack" style={{ gap: 8 }}>
        <div className="row between small muted">
          <span>Question {i + 1} of {total}</span>
          <span>{Math.round(((i + 1) / total) * 100)}%</span>
        </div>
        <ProgressBar value={(i + 1) / total} />
      </div>

      {saveError && <p className="msg msg-error">{saveError}</p>}

      <section key={i} className={'card stack ' + (dir === 'next' ? 'slide-next' : 'slide-prev')}>
        <h2 className="q-title">{q.question}</h2>
        <div className="stack" style={{ gap: 10 }}>
          {q.options.map((o, k) => (
            <button key={k} type="button" className="option" aria-pressed={answers[i] === k} onClick={() => select(k)}>
              <span className="option-key">{String.fromCharCode(65 + k)}</span>
              <span>{o}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="row between">
        <Button variant="ghost" icon={ChevronLeft} disabled={i === 0} onClick={() => step(-1)}>Previous</Button>
        {i < total - 1 ? (
          <Button icon={ChevronRight} onClick={() => step(1)}>Next</Button>
        ) : (
          <Button icon={Check} onClick={onSubmitClick}>Submit</Button>
        )}
      </div>

      <Modal
        open={confirmSubmit}
        title="Submit with unanswered questions?"
        onClose={() => setConfirmSubmit(false)}
        actions={
          <>
            <Button variant="ghost" onClick={() => setConfirmSubmit(false)}>Keep going</Button>
            <Button icon={Check} onClick={submit}>Submit anyway</Button>
          </>
        }
      >
        {unanswered} {unanswered === 1 ? 'question is' : 'questions are'} unanswered and will count as incorrect.
      </Modal>

      <Modal
        open={quit}
        title="Quit this quiz?"
        onClose={() => setQuit(false)}
        actions={
          <>
            <Button variant="ghost" onClick={() => setQuit(false)}>Stay</Button>
            <Button variant="danger" onClick={() => go('/library/start')}>Quit</Button>
          </>
        }
      >
        Your answers so far will be discarded.
      </Modal>
    </div>
  )
}
