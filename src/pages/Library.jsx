import { useState } from 'react'
import { Play, Download, Pencil, Trash2, Plus, Upload, BookOpen } from 'lucide-react'
import { Button, IconButton, PageHeader, Modal, EmptyState } from '../components/ui.jsx'
import { getQuizzes, deleteQuiz } from '../lib/storage.js'
import { toExport } from '../lib/quizFormat.js'
import { downloadText, slug } from '../lib/download.js'
import { go } from '../lib/router.js'

export default function Library({ mode }) {
  const [quizzes, setQuizzes] = useState(getQuizzes)
  const [target, setTarget] = useState(null)
  const isExport = mode === 'export'

  function handleExport(q) {
    downloadText(slug(q.title) + '.json', JSON.stringify(toExport(q), null, 2))
  }

  function confirmDelete() {
    deleteQuiz(target.id)
    setQuizzes(getQuizzes())
    setTarget(null)
  }

  return (
    <div className="stack">
      <PageHeader
        title={isExport ? 'Export a quiz' : 'Choose a quiz'}
        subtitle={isExport ? 'Downloads a .json file in the import format.' : 'Tap Start to begin.'}
        back="/"
        actions={<Button size="sm" variant="soft" icon={Plus} onClick={() => go('/create')}>New</Button>}
      />

      {quizzes.length === 0 ? (
        <EmptyState icon={BookOpen} title="No quizzes yet" text="Create a quiz or import one from a JSON file.">
          <Button icon={Plus} onClick={() => go('/create')}>Create</Button>
          <Button variant="ghost" icon={Upload} onClick={() => go('/import')}>Import</Button>
        </EmptyState>
      ) : (
        quizzes.map((q, n) => (
          <article key={q.id} className="card rise" style={{ '--i': n }}>
            <div className="stack" style={{ gap: 6 }}>
              <h3>{q.title}</h3>
              {q.description && <p className="muted small">{q.description}</p>}
              <span className="muted small">{q.questions.length} {q.questions.length === 1 ? 'question' : 'questions'}</span>
            </div>
            <div className="row" style={{ marginTop: 14 }}>
              <Button variant={isExport ? 'soft' : 'primary'} icon={Play} onClick={() => go('/take/' + q.id)}>Start</Button>
              <Button variant={isExport ? 'primary' : 'soft'} icon={Download} onClick={() => handleExport(q)}>Export</Button>
              <span className="grow" />
              <IconButton icon={Pencil} label="Edit quiz" onClick={() => go('/edit/' + q.id)} />
              <IconButton icon={Trash2} label="Delete quiz" onClick={() => setTarget(q)} />
            </div>
          </article>
        ))
      )}

      <Modal
        open={!!target}
        title="Delete this quiz?"
        onClose={() => setTarget(null)}
        actions={
          <>
            <Button variant="ghost" onClick={() => setTarget(null)}>Cancel</Button>
            <Button variant="danger" icon={Trash2} onClick={confirmDelete}>Delete</Button>
          </>
        }
      >
        {target ? '"' + target.title + '" will be removed. Past results are kept.' : ''}
      </Modal>
    </div>
  )
}
