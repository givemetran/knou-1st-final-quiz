import { Router } from 'express'
import { getDb } from '../db.js'

const router = Router()

router.get('/', (req, res) => {
  const db = getDb()
  const { subject_id } = req.query
  let sql = 'SELECT id, subject_id, title, section_order FROM summaries WHERE 1=1'
  const params: unknown[] = []
  if (subject_id) { sql += ' AND subject_id = ?'; params.push(subject_id) }
  sql += ' ORDER BY section_order'
  res.json(db.prepare(sql).all(...params))
})

router.get('/:id', (req, res) => {
  const db = getDb()
  const row = db.prepare('SELECT * FROM summaries WHERE id = ?').get(req.params.id)
  if (!row) return res.status(404).json({ error: 'Not found' })
  res.json(row)
})

export default router
