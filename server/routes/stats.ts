import { Router } from 'express'
import { getDb } from '../db.js'

const router = Router()

router.get('/', (_req, res) => {
  const db = getDb()
  const subjects = db.prepare('SELECT * FROM subjects').all() as Array<{ id: number; name: string }>

  const stats = subjects.map(s => {
    const total = (db.prepare(
      'SELECT COUNT(*) as cnt FROM quiz_questions WHERE subject_id = ?'
    ).get(s.id) as { cnt: number }).cnt

    const attempted = (db.prepare(`
      SELECT COUNT(DISTINCT a.question_id) as cnt
      FROM quiz_attempts a
      JOIN quiz_questions q ON a.question_id = q.id
      WHERE q.subject_id = ?
    `).get(s.id) as { cnt: number }).cnt

    const correct = (db.prepare(`
      SELECT COUNT(*) as cnt FROM (
        SELECT a.question_id FROM quiz_attempts a
        INNER JOIN (
          SELECT question_id, MAX(id) as max_id FROM quiz_attempts GROUP BY question_id
        ) latest ON a.id = latest.max_id
        JOIN quiz_questions q ON a.question_id = q.id
        WHERE a.is_correct = 1 AND q.subject_id = ?
      )
    `).get(s.id) as { cnt: number }).cnt

    return {
      subject_id: s.id,
      subject_name: s.name,
      total_questions: total,
      attempted,
      correct,
      accuracy: attempted > 0 ? Math.round((correct / attempted) * 100) : 0,
    }
  })

  res.json(stats)
})

export default router
