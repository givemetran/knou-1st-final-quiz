import { describe, it, expect, beforeAll } from 'vitest'
import request from 'supertest'
import { getDb } from '../db.js'
import app from '../index.js'

beforeAll(() => {
  const db = getDb()
  db.prepare(`INSERT OR IGNORE INTO subjects (id, name) VALUES (1, 'JAVA')`).run()
  db.prepare(`
    INSERT OR IGNORE INTO quiz_questions
    (id, subject_id, year, question_no, question, choice1, choice2, answer)
    VALUES (1, 1, '2019', 1, '테스트 질문', '선택1', '선택2', 1)
  `).run()
  db.prepare(`
    INSERT OR IGNORE INTO summaries
    (id, subject_id, file_path, title, content, section_order)
    VALUES (1, 1, 'test.md', '테스트 요약', '요약 내용', 1)
  `).run()
})

describe('GET /api/subjects', () => {
  it('returns subject list', async () => {
    const res = await request(app).get('/api/subjects')
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
    expect(res.body[0]).toHaveProperty('name', 'JAVA')
  })
})

describe('GET /api/subjects/:id/years', () => {
  it('returns years for subject', async () => {
    const res = await request(app).get('/api/subjects/1/years')
    expect(res.status).toBe(200)
    expect(res.body).toContain('2019')
  })
})

describe('GET /api/quizzes', () => {
  it('returns all quizzes for subject', async () => {
    const res = await request(app).get('/api/quizzes?subject_id=1')
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
    expect(res.body.length).toBeGreaterThan(0)
  })

  it('filters by year', async () => {
    const res = await request(app).get('/api/quizzes?subject_id=1&year=2019')
    expect(res.status).toBe(200)
    expect(res.body.every((q: { year: string }) => q.year === '2019')).toBe(true)
  })
})

describe('POST /api/quizzes/attempts', () => {
  it('records a correct attempt', async () => {
    const res = await request(app)
      .post('/api/quizzes/attempts')
      .send({ question_id: 1, is_correct: 1 })
    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('id')
  })

  it('returns 400 with missing fields', async () => {
    const res = await request(app)
      .post('/api/quizzes/attempts')
      .send({ question_id: 1 })
    expect(res.status).toBe(400)
  })
})

describe('GET /api/quizzes/attempts/wrong', () => {
  it('returns wrong questions', async () => {
    await request(app)
      .post('/api/quizzes/attempts')
      .send({ question_id: 1, is_correct: 0 })
    const res = await request(app).get('/api/quizzes/attempts/wrong?subject_id=1')
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
  })
})

describe('GET /api/summaries', () => {
  it('returns summaries for subject', async () => {
    const res = await request(app).get('/api/summaries?subject_id=1')
    expect(res.status).toBe(200)
    expect(res.body[0]).toHaveProperty('title', '테스트 요약')
  })
})

describe('GET /api/summaries/:id', () => {
  it('returns single summary with content', async () => {
    const res = await request(app).get('/api/summaries/1')
    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('content', '요약 내용')
  })

  it('returns 404 for missing summary', async () => {
    const res = await request(app).get('/api/summaries/9999')
    expect(res.status).toBe(404)
  })
})

describe('GET /api/stats', () => {
  it('returns stats array', async () => {
    const res = await request(app).get('/api/stats')
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
    expect(res.body[0]).toHaveProperty('total_questions')
  })
})

describe('GET /api/search', () => {
  it('returns matching quizzes and summaries', async () => {
    const res = await request(app).get('/api/search?q=테스트')
    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('quizzes')
    expect(res.body).toHaveProperty('summaries')
  })

  it('returns empty for short query', async () => {
    const res = await request(app).get('/api/search?q=a')
    expect(res.status).toBe(200)
    expect(res.body.quizzes).toHaveLength(0)
  })
})
