import { Router } from 'express'
import { getDb } from '../db.js'

const router = Router()

router.get('/', (req, res) => {
  const { q, subject_id } = req.query
  if (!q || typeof q !== 'string' || q.trim().length < 2) {
    return res.json({ quizzes: [], summaries: [] })
  }
  const db = getDb()
  const term = `%${q.trim()}%`

  let quizSql = `
    SELECT q.id, q.subject_id, s.name as subject_name, q.year, q.question_no,
           q.question, q.answer
    FROM quiz_questions q
    JOIN subjects s ON q.subject_id = s.id
    WHERE q.question LIKE ?
  `
  const quizParams: unknown[] = [term]
  if (subject_id) { quizSql += ' AND q.subject_id = ?'; quizParams.push(subject_id) }
  quizSql += ' LIMIT 50'

  let sumSql = `
    SELECT s.id, s.subject_id, sub.name as subject_name, s.title, s.section_order
    FROM summaries s
    JOIN subjects sub ON s.subject_id = sub.id
    WHERE (s.title LIKE ? OR s.content LIKE ?)
  `
  const sumParams: unknown[] = [term, term]
  if (subject_id) { sumSql += ' AND s.subject_id = ?'; sumParams.push(subject_id) }
  sumSql += ' LIMIT 20'

  const quizzes = db.prepare(quizSql).all(...quizParams)
  const summaries = db.prepare(sumSql).all(...sumParams)

  res.json({ quizzes, summaries })
})

export default router
