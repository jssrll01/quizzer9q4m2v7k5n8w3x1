import { FileDown, Play, Plus } from 'lucide-react'
import { Button, PageHeader } from '../components/ui.jsx'
import { PASS_MARK, templateJson } from '../lib/quizFormat.js'
import { downloadText } from '../lib/download.js'
import { go } from '../lib/router.js'

const EXAMPLE = `{
  "title": "Sample Quiz",
  "description": "Optional summary",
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

const FAQ = [
  ['Where is my data stored?', 'In this browser, on this device. Nothing is sent to a server, so there is no account and no sync between devices.'],
  ['How do I move quizzes to another device?', 'Open Quizzes, tap Export on a quiz, send the .json file to the other device, and use Import there.'],
  ['Why did my quizzes disappear?', 'Clearing site data or browser storage removes them. Keep exported .json files as a backup.'],
  ['Can I change my name on a certificate?', 'Yes. Open the certificate and tap Change name. The certificate ID stays the same.'],
  ['Why is there no Install button?', 'Install needs a secure address (https or localhost) and a browser that supports it. On iPhone use Share, then Add to Home Screen.']
]

export default function Guide() {
  return (
    <div className="stack">
      <PageHeader title="Guide" subtitle="Everything you need to use QUIZX" />

      <section className="card stack rise">
        <h2>Quick start</h2>
        <ol className="steps">
          <li className="step"><span className="step-n">1</span><div><strong>Get a quiz</strong><p className="muted small">Use Create to write questions yourself, or Import to load a .json file.</p></div></li>
          <li className="step"><span className="step-n">2</span><div><strong>Start it</strong><p className="muted small">Open Quizzes and tap Start on the quiz you want.</p></div></li>
          <li className="step"><span className="step-n">3</span><div><strong>Submit</strong><p className="muted small">Use Next and Previous, then Submit on the last question.</p></div></li>
          <li className="step"><span className="step-n">4</span><div><strong>Review</strong><p className="muted small">See your score, the correct answers and the explanations.</p></div></li>
        </ol>
        <div className="row">
          <Button icon={Play} onClick={() => go('/library/start')}>Open quizzes</Button>
          <Button variant="ghost" icon={Plus} onClick={() => go('/create')}>Create a quiz</Button>
        </div>
      </section>

      <section className="card stack rise" style={{ '--i': 1 }}>
        <h2>Creating a quiz</h2>
        <ul className="stack muted small" style={{ gap: 8 }}>
          <li>Give the quiz a title, then add questions one by one.</li>
          <li>Each question needs 2 to 6 options. Select the radio button next to the correct one.</li>
          <li>The explanation is optional but appears in the results review.</li>
          <li>Use the arrows to reorder, the pencil to edit and the bin to delete.</li>
          <li>Press Save at the top when you are done. Unsaved changes are lost if you leave.</li>
        </ul>
      </section>

      <section className="card stack rise" style={{ '--i': 2 }}>
        <h2>Results and certificates</h2>
        <ul className="stack muted small" style={{ gap: 8 }}>
          <li>The pass mark is {PASS_MARK}% of questions answered correctly.</li>
          <li>Unanswered questions count as incorrect.</li>
          <li>Every attempt is saved in Results, with a full review.</li>
          <li>When you pass, tap Get certificate, enter the student name and download it as PNG or JPG.</li>
        </ul>
      </section>

      <section className="card stack rise" style={{ '--i': 3 }}>
        <h2>Quiz file format</h2>
        <pre className="code">{EXAMPLE}</pre>
        <ul className="stack muted small" style={{ gap: 8 }}>
          <li>"correctAnswer" is the exact text of the right option (a letter A to F also works).</li>
          <li>"number" and "explanation" are optional. Order follows the array.</li>
          <li>A plain array of questions also works. The file name then becomes the title.</li>
        </ul>
        <div className="row">
          <Button variant="soft" icon={FileDown} onClick={() => downloadText('quizx-template.json', JSON.stringify(templateJson(), null, 2))}>
            Download sample template
          </Button>
        </div>
      </section>

      <section className="card stack rise" style={{ '--i': 4 }}>
        <h2>Install and offline</h2>
        <ul className="stack muted small" style={{ gap: 8 }}>
          <li>Open the app once with internet. After that it works offline.</li>
          <li>Tap Install app on Home to add it to your home screen.</li>
          <li>On iPhone or iPad use Share, then Add to Home Screen.</li>
        </ul>
      </section>

      <section className="card rise" style={{ '--i': 5 }}>
        <h2 style={{ marginBottom: 6 }}>Questions</h2>
        {FAQ.map(([q, a]) => (
          <details className="faq" key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
    </div>
  )
}
