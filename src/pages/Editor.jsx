import { useRef, useState } from 'react'
import { Plus, Check, X, ChevronUp, ChevronDown, Pencil, Trash2, Save, FileQuestion } from 'lucide-react'
import { Button, IconButton, PageHeader, Modal, EmptyState } from '../components/ui.jsx'
import { getQuiz, saveQuiz, uid } from '../lib/storage.js'
import { MIN_OPTIONS, MAX_OPTIONS } from '../lib/quizFormat.js'
import { go } from '../lib/router.js'

const blank = () => ({ question: '', options: ['', ''], correctIndex: 0, explanation: '' })
const letter = (i) => String.fromCharCode(65 + i)

export default function Editor({ quizId }) {
  const existing = quizId ? getQuiz(quizId) : null
  const [title, setTitle] = useState(existing ? existing.title : '')
  const [description, setDescription] = useState(existing ? existing.description || '' : '')
  const [questions, setQuestions] = useState(existing ? existing.questions : [])
  const [draft, setDraft] = useState(blank())
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [removeId, setRemoveId] = useState(null)
  const formRef = useRef(null)

  if (quizId && !existing) {
    return (
      <EmptyState icon={FileQuestion} title="Quiz not found" text="It may have been deleted.">
        <Button onClick={() => go('/library/start')}>Back to library</Button>
      </EmptyState>
    )
  }

  const patch = (p) => setDraft((d) => ({ ...d, ...p }))
  const setOpt = (i, v) => patch({ options: draft.options.map((o, k) => (k === i ? v : o)) })
  const addOpt = () => {
    if (draft.options.length < MAX_OPTIONS) patch({ options: [...draft.options, ''] })
  }
  const removeOpt = (i) => {
    if (draft.options.length <= MIN_OPTIONS) return
    let c = draft.correctIndex
    if (i < c) c -= 1
    else if (i === c) c = 0
    patch({ options: draft.options.filter((_, k) => k !== i), correctIndex: c })
  }

  function submitQuestion() {
    const text = draft.question.trim()
    const opts = draft.options.map((o) => o.trim())
    if (!text) return setError('Enter the question text.')
    if (opts.some((o) => !o)) return setError('Fill in every option or remove the empty ones.')
    if (new Set(opts.map((o) => o.toLowerCase())).size !== opts.length) {
      return setError('Options must be different from each other.')
    }
    const item = {
      id: editingId || uid('q'),
      question: text,
      options: opts,
      correctIndex: draft.correctIndex,
      explanation: draft.explanation.trim()
    }
    setQuestions((qs) => (editingId ? qs.map((q) => (q.id === editingId ? item : q)) : [...qs, item]))
    setDraft(blank())
    setEditingId(null)
    setError('')
  }

  function startEdit(q) {
    setDraft({ question: q.question, options: [...q.options], correctIndex: q.correctIndex, explanation: q.explanation || '' })
    setEditingId(q.id)
    setError('')
    if (formRef.current) formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function cancelEdit() {
    setDraft(blank())
    setEditingId(null)
    setError('')
  }

  function move(i, d) {
    const j = i + d
    if (j < 0 || j >= questions.length) return
    const next = [...questions]
    const tmp = next[i]
    next[i] = next[j]
    next[j] = tmp
    setQuestions(next)
  }

  function confirmRemove() {
    setQuestions((qs) => qs.filter((q) => q.id !== removeId))
    if (editingId === removeId) cancelEdit()
    setRemoveId(null)
  }

  function saveAll() {
    if (!title.trim()) return setSaveError('Give the quiz a title.')
    if (questions.length === 0) return setSaveError('Add at least one question before saving.')
    try {
      saveQuiz({
        id: existing ? existing.id : undefined,
        title: title.trim(),
        description: description.trim(),
        questions
      })
      go('/library/start')
    } catch (e) {
      setSaveError(e.message)
    }
  }

  return (
    <div className="stack">
      <PageHeader
        title={existing ? 'Edit quiz' : 'Create quiz'}
        back="/"
        actions={<Button icon={Save} onClick={saveAll}>Save</Button>}
      />
      {saveError && <p className="msg msg-error">{saveError}</p>}

      <section className="card stack rise">
        <label className="field">
          Quiz title
          <input className="input" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Biology Chapter 3" />
        </label>
        <label className="field">
          Description (optional)
          <input className="input" value={description} maxLength={240} onChange={(e) => setDescription(e.target.value)} placeholder="Short summary" />
        </label>
      </section>

      <section className="card stack rise" style={{ '--i': 1 }} ref={formRef}>
        <h2>{editingId ? 'Edit question' : 'Add a question'}</h2>
        <label className="field">
          Question
          <textarea className="input" rows={3} value={draft.question} onChange={(e) => patch({ question: e.target.value })} />
        </label>
        <div className="field">
          Options (select the correct one)
          {draft.options.map((o, i) => (
            <div className="opt-row" key={i}>
              <input
                type="radio"
                name="correct"
                checked={draft.correctIndex === i}
                onChange={() => patch({ correctIndex: i })}
                aria-label={'Mark option ' + letter(i) + ' as correct'}
              />
              <input className="input" value={o} placeholder={'Option ' + letter(i)} onChange={(e) => setOpt(i, e.target.value)} />
              <IconButton icon={X} label="Remove option" disabled={draft.options.length <= MIN_OPTIONS} onClick={() => removeOpt(i)} />
            </div>
          ))}
          {draft.options.length < MAX_OPTIONS && (
            <div>
              <Button variant="ghost" size="sm" icon={Plus} onClick={addOpt}>Add option</Button>
            </div>
          )}
        </div>
        <label className="field">
          Explanation (shown in the results review)
          <textarea className="input" rows={2} value={draft.explanation} onChange={(e) => patch({ explanation: e.target.value })} />
        </label>
        {error && <p className="msg msg-error">{error}</p>}
        <div className="row">
          <Button icon={editingId ? Check : Plus} onClick={submitQuestion}>{editingId ? 'Update question' : 'Add question'}</Button>
          {editingId && <Button variant="ghost" onClick={cancelEdit}>Cancel</Button>}
        </div>
      </section>

      <h2 className="rise" style={{ '--i': 2 }}>Questions ({questions.length})</h2>
      {questions.length === 0 ? (
        <p className="muted">No questions yet. Add your first one above.</p>
      ) : (
        <ul className="stack" style={{ gap: 12 }}>
          {questions.map((q, n) => (
            <li key={q.id} className="card q-item rise" style={{ '--i': Math.min(n, 6) }}>
              <div className="q-num">{n + 1}</div>
              <div className="grow">
                <p className="q-text">{q.question}</p>
                <p className="muted small">{q.options.length} options - Answer: {letter(q.correctIndex)}</p>
              </div>
              <div className="q-tools">
                <IconButton icon={ChevronUp} label="Move up" disabled={n === 0} onClick={() => move(n, -1)} />
                <IconButton icon={ChevronDown} label="Move down" disabled={n === questions.length - 1} onClick={() => move(n, 1)} />
                <IconButton icon={Pencil} label="Edit question" onClick={() => startEdit(q)} />
                <IconButton icon={Trash2} label="Delete question" onClick={() => setRemoveId(q.id)} />
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={!!removeId}
        title="Delete this question?"
        onClose={() => setRemoveId(null)}
        actions={
          <>
            <Button variant="ghost" onClick={() => setRemoveId(null)}>Cancel</Button>
            <Button variant="danger" icon={Trash2} onClick={confirmRemove}>Delete</Button>
          </>
        }
      >
        This removes the question from the quiz draft. Remember to press Save afterward.
      </Modal>
    </div>
  )
}
