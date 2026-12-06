import { uid } from './storage.js'

export const PASS_MARK = 85
export const MIN_OPTIONS = 2
export const MAX_OPTIONS = 6
const MAX_QUESTIONS = 500

/* Internal quiz -> import/export JSON format */
export function toExport(quiz) {
  return {
    title: quiz.title,
    description: quiz.description || '',
    questions: quiz.questions.map((q, i) => ({
      number: i + 1,
      question: q.question,
      options: q.options,
      correctAnswer: q.options[q.correctIndex],
      explanation: q.explanation || ''
    }))
  }
}

export function templateJson() {
  return {
    title: 'Sample Quiz',
    description: 'Replace this with your own questions.',
    questions: [
      {
        number: 1,
        question: 'What is the capital of France?',
        options: ['Berlin', 'Paris', 'Madrid', 'Rome'],
        correctAnswer: 'Paris',
        explanation: 'Paris has been the capital of France for centuries.'
      },
      {
        number: 2,
        question: 'Which planet is known as the Red Planet?',
        options: ['Venus', 'Jupiter', 'Mars'],
        correctAnswer: 'Mars',
        explanation: 'Iron oxide on its surface gives Mars a red color.'
      }
    ]
  }
}

/* Validate JSON text. Returns { ok: true, quiz } or { ok: false, errors[] } */
export function parseQuizJson(text, fallbackTitle = 'Imported quiz') {
  const errors = []
  let data
  try {
    data = JSON.parse(text)
  } catch (e) {
    return { ok: false, errors: ['The file is not valid JSON (' + e.message + ').'] }
  }

  let title = fallbackTitle
  let description = ''
  let rawQs

  if (Array.isArray(data)) {
    rawQs = data
  } else if (data && typeof data === 'object') {
    if (data.title !== undefined) {
      if (typeof data.title !== 'string' || !data.title.trim()) {
        errors.push('"title" must be non-empty text.')
      } else {
        title = data.title.trim()
      }
    }
    if (data.description !== undefined && data.description !== null) {
      if (typeof data.description !== 'string') errors.push('"description" must be text.')
      else description = data.description.trim()
    }
    rawQs = data.questions
    if (!Array.isArray(rawQs)) {
      errors.push('Missing "questions": it must be an array of question objects.')
      return { ok: false, errors }
    }
  } else {
    return {
      ok: false,
      errors: ['The top level must be an object with a "questions" array, or an array of questions.']
    }
  }

  if (rawQs.length === 0) errors.push('"questions" is empty. Add at least one question.')
  if (rawQs.length > MAX_QUESTIONS) {
    errors.push('Too many questions (' + rawQs.length + '). The limit is ' + MAX_QUESTIONS + '.')
    return { ok: false, errors }
  }

  const questions = []
  rawQs.forEach((raw, i) => {
    const label = 'Question ' + (i + 1)
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      errors.push(label + ': must be an object.')
      return
    }
    const before = errors.length

    if (raw.number !== undefined && !(Number.isInteger(raw.number) && raw.number > 0)) {
      errors.push(label + ': "number" must be a positive whole number.')
    }

    const qtext = typeof raw.question === 'string' ? raw.question.trim() : ''
    if (!qtext) errors.push(label + ': "question" is missing or empty.')

    let opts = []
    if (!Array.isArray(raw.options)) {
      errors.push(label + ': "options" must be an array.')
    } else {
      if (raw.options.length < MIN_OPTIONS || raw.options.length > MAX_OPTIONS) {
        errors.push(label + ': "options" needs ' + MIN_OPTIONS + ' to ' + MAX_OPTIONS + ' items (found ' + raw.options.length + ').')
      }
      opts = raw.options.map((o) =>
        typeof o === 'string' ? o.trim() : typeof o === 'number' ? String(o) : ''
      )
      if (opts.some((o) => !o)) {
        errors.push(label + ': every option must be non-empty text.')
      } else if (new Set(opts.map((o) => o.toLowerCase())).size !== opts.length) {
        errors.push(label + ': options must be unique.')
      }
    }

    let correctIndex = -1
    if (typeof raw.correctAnswer !== 'string' || !raw.correctAnswer.trim()) {
      errors.push(label + ': "correctAnswer" must be the exact text of one option.')
    } else if (opts.length) {
      const ans = raw.correctAnswer.trim().toLowerCase()
      correctIndex = opts.findIndex((o) => o.toLowerCase() === ans)
      if (correctIndex < 0 && /^[a-f]$/.test(ans) && ans.charCodeAt(0) - 97 < opts.length) {
        correctIndex = ans.charCodeAt(0) - 97
      }
      if (correctIndex < 0) {
        errors.push(label + ': "correctAnswer" ("' + raw.correctAnswer + '") does not match any option.')
      }
    }

    if (raw.explanation !== undefined && raw.explanation !== null && typeof raw.explanation !== 'string') {
      errors.push(label + ': "explanation" must be text.')
    }

    if (errors.length === before) {
      questions.push({
        id: uid('q'),
        question: qtext,
        options: opts,
        correctIndex,
        explanation: (raw.explanation || '').trim()
      })
    }
  })

  if (errors.length) return { ok: false, errors }
  return { ok: true, quiz: { title, description, questions } }
}
