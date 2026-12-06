import { useRef, useState } from 'react'
import { Upload, FileDown, Save, Play, Check, TriangleAlert } from 'lucide-react'
import { Button, PageHeader } from '../components/ui.jsx'
import { parseQuizJson, templateJson } from '../lib/quizFormat.js'
import { saveQuiz } from '../lib/storage.js'
import { downloadText } from '../lib/download.js'
import { go } from '../lib/router.js'

const EXAMPLE = `{
  "title": "Sample Quiz",
  "questions": [
    {
      "number": 1,
      "question": "Question text",
      "options": ["A text", "B text", "C text"],
      "correctAnswer": "B text",
      "explanation": "Why B is right"
    }
  ]
}`

export default function Import() {
  const inputRef = useRef(null)
  const [state, setState] = useState({ status: 'idle' })

  async function onFile(e) {
    const file = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!file) return
    const fail = (errors) => setState({ status: 'error', fileName: file.name, errors })

    if (!/\.json$/i.test(file.name)) return fail(['The file must have a .json extension.'])
    if (file.size > 2 * 1024 * 1024) return fail(['The file is larger than 2 MB.'])

    let text
    try {
      text = await file.text()
    } catch {
      return fail(['The file could not be read.'])
    }
    const res = parseQuizJson(text, file.name.replace(/\.json$/i, ''))
    if (res.ok) setState({ status: 'ready', fileName: file.name, quiz: res.quiz })
    else fail(res.errors)
  }

  function save() {
    try {
      const saved = saveQuiz(state.quiz)
      setState({ status: 'saved', quiz: saved })
    } catch (e) {
      setState({ status: 'error', fileName: state.fileName, errors: [e.message] })
    }
  }

  return (
    <div className="stack">
      <PageHeader title="Import quiz" subtitle="Load a quiz from a .json file." back="/" />

      <section className="card stack rise">
        <input ref={inputRef} type="file" accept=".json,application/json" onChange={onFile} hidden />
        <div className="row">
          <Button icon={Upload} onClick={() => inputRef.current && inputRef.current.click()}>Choose .json file</Button>
          <Button variant="ghost" icon={FileDown} onClick={() => downloadText('quizx-template.json', JSON.stringify(templateJson(), null, 2))}>
            Sample template
          </Button>
        </div>

        {state.status === 'error' && (
          <div className="msg msg-error" role="alert">
            <div className="row" style={{ gap: 8 }}>
              <TriangleAlert size={18} aria-hidden="true" />
              <strong>Could not import {state.fileName}</strong>
            </div>
            <ul className="err-list">
              {state.errors.slice(0, 12).map((m, i) => (
                <li key={i}>{m}</li>
              ))}
              {state.errors.length > 12 && <li>...and {state.errors.length - 12} more problems.</li>}
            </ul>
          </div>
        )}

        {state.status === 'ready' && (
          <div className="msg msg-success">
            <div className="row" style={{ gap: 8 }}>
              <Check size={18} aria-hidden="true" />
              <strong>File is valid</strong>
            </div>
            <p style={{ marginTop: 6 }}>
              "{state.quiz.title}" with {state.quiz.questions.length} {state.quiz.questions.length === 1 ? 'question' : 'questions'}.
            </p>
            <div style={{ marginTop: 12 }}>
              <Button icon={Save} onClick={save}>Save to library</Button>
            </div>
          </div>
        )}

        {state.status === 'saved' && (
          <div className="msg msg-success">
            <div className="row" style={{ gap: 8 }}>
              <Check size={18} aria-hidden="true" />
              <strong>Quiz saved</strong>
            </div>
            <div className="row" style={{ marginTop: 12 }}>
              <Button icon={Play} onClick={() => go('/take/' + state.quiz.id)}>Start now</Button>
              <Button variant="ghost" onClick={() => go('/library/start')}>Open library</Button>
            </div>
          </div>
        )}
      </section>

      <section className="card stack rise" style={{ '--i': 1 }}>
        <h2>File format</h2>
        <pre className="code">{EXAMPLE}</pre>
        <ul className="stack muted small" style={{ gap: 6 }}>
          <li>Each question needs 2 to 6 options.</li>
          <li>"correctAnswer" is the exact text of the right option (a letter A to F also works).</li>
          <li>"number" and "explanation" are optional but recommended. Order follows the array.</li>
          <li>A plain array of questions is accepted too; the file name becomes the title.</li>
        </ul>
      </section>
    </div>
  )
}
