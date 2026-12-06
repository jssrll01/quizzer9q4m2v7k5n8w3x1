const QUIZ_KEY = 'quizx:quizzes'
const ATTEMPT_KEY = 'quizx:attempts'
const MAX_ATTEMPTS = 200

function read(key) {
  try {
    const raw = localStorage.getItem(key)
    const data = raw ? JSON.parse(raw) : []
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    throw new Error('Storage is full or unavailable in this browser.')
  }
}

export function uid(prefix = 'id') {
  return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

/* Quizzes
   quiz = { id, title, description, createdAt, updatedAt,
            questions: [{ id, question, options[], correctIndex, explanation }] } */
export const getQuizzes = () => read(QUIZ_KEY)
export const getQuiz = (id) => read(QUIZ_KEY).find((q) => q.id === id) || null

export function saveQuiz(quiz) {
  const list = read(QUIZ_KEY)
  const now = new Date().toISOString()
  const idx = quiz.id ? list.findIndex((q) => q.id === quiz.id) : -1
  let rec
  if (idx >= 0) {
    rec = { ...list[idx], ...quiz, updatedAt: now }
    list[idx] = rec
  } else {
    rec = { ...quiz, id: uid('quiz'), createdAt: now, updatedAt: now }
    list.unshift(rec)
  }
  write(QUIZ_KEY, list)
  return rec
}

export function deleteQuiz(id) {
  write(QUIZ_KEY, read(QUIZ_KEY).filter((q) => q.id !== id))
}

/* Attempts keep a snapshot of the questions so review still works
   after the quiz is edited or deleted. Newest first. */
export const getAttempts = () => read(ATTEMPT_KEY)
export const getAttempt = (id) => read(ATTEMPT_KEY).find((a) => a.id === id) || null

export function addAttempt(data) {
  const attempt = { ...data, id: uid('att'), date: new Date().toISOString() }
  const list = [attempt, ...read(ATTEMPT_KEY)].slice(0, MAX_ATTEMPTS)
  write(ATTEMPT_KEY, list)
  return attempt
}

export function clearAttempts() {
  write(ATTEMPT_KEY, [])
}

export function updateAttempt(id, patch) {
  const list = read(ATTEMPT_KEY)
  const idx = list.findIndex((a) => a.id === id)
  if (idx < 0) return null
  list[idx] = { ...list[idx], ...patch }
  write(ATTEMPT_KEY, list)
  return list[idx]
}
