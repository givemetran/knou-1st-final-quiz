import { Router } from 'express'
import { getDb } from '../db.js'

const router = Router()

// GET /api/quizzes?subject_id=1&year=2019&shuffle=true&wrong_only=false
router.get('/', (req, res) => {
  const db = getDb()
  const { subject_id, year, shuffle, wrong_only } = req.query

  let sql = 'SELECT * FROM quiz_questions WHERE 1=1'
  const params: unknown[] = []

  if (subject_id) { sql += ' AND subject_id = ?'; params.push(subject_id) }
  if (year && year !== 'all') { sql += ' AND year = ?'; params.push(year) }
  if (wrong_only === 'true') {
    sql += ` AND id IN (
      SELECT a.question_id FROM quiz_attempts a
      INNER JOIN (
        SELECT question_id, MAX(id) AS max_id FROM quiz_attempts GROUP BY question_id
      ) latest ON a.id = latest.max_id
      WHERE a.is_correct = 0
    )`
  }
  sql += ' ORDER BY question_no'

  let questions = db.prepare(sql).all(...params)

  if (shuffle === 'true') {
    questions = [...questions].sort(() => Math.random() - 0.5)
  }

  res.json(questions)
})

// POST /api/quizzes/attempts
router.post('/attempts', (req, res) => {
  const db = getDb()
  const { question_id, is_correct } = req.body as { question_id: number; is_correct: number }
  if (!question_id || is_correct === undefined) {
    return res.status(400).json({ error: 'question_id, is_correct required' })
  }
  const result = db.prepare(
    'INSERT INTO quiz_attempts (question_id, is_correct) VALUES (?, ?)'
  ).run(question_id, is_correct ? 1 : 0)
  res.json({ id: result.lastInsertRowid })
})

// GET /api/quizzes/attempts/wrong?subject_id=1
router.get('/attempts/wrong', (req, res) => {
  const db = getDb()
  const { subject_id } = req.query
  let sql = `
    SELECT q.* FROM quiz_questions q
    INNER JOIN (
      SELECT a.question_id FROM quiz_attempts a
      INNER JOIN (
        SELECT question_id, MAX(id) AS max_id FROM quiz_attempts GROUP BY question_id
      ) latest ON a.id = latest.max_id
      WHERE a.is_correct = 0
    ) wrong ON wrong.question_id = q.id
  `
  const params: unknown[] = []
  if (subject_id) { sql += ' WHERE q.subject_id = ?'; params.push(subject_id) }
  res.json(db.prepare(sql).all(...params))
})

export default router
