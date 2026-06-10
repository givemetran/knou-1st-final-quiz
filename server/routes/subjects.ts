import { Router } from 'express'
import { getDb } from '../db.js'

const router = Router()

router.get('/', (_req, res) => {
  const db = getDb()
  const subjects = db.prepare('SELECT * FROM subjects ORDER BY id').all()
  res.json(subjects)
})

router.get('/:id/years', (req, res) => {
  const db = getDb()
  const years = db.prepare(
    'SELECT DISTINCT year FROM quiz_questions WHERE subject_id = ? ORDER BY year'
  ).all(req.params.id) as Array<{ year: string }>
  res.json(years.map(r => r.year))
})

export default router
