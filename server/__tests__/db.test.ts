import { describe, it, expect, afterEach } from 'vitest'
import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'

const TEST_DB = path.join(process.cwd(), 'test-db-unit.db')

function makeDb() {
  const db = new Database(TEST_DB)
  db.pragma('foreign_keys = ON')
  db.exec(`
    CREATE TABLE IF NOT EXISTS subjects (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE NOT NULL);
    CREATE TABLE IF NOT EXISTS quiz_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL REFERENCES subjects(id),
      year TEXT NOT NULL, question_no INTEGER NOT NULL, question TEXT NOT NULL,
      choice1 TEXT, choice2 TEXT, choice3 TEXT, choice4 TEXT, choice5 TEXT,
      answer INTEGER, explanation TEXT, has_image INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS quiz_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER NOT NULL REFERENCES quiz_questions(id),
      is_correct INTEGER NOT NULL,
      attempted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `)
  return db
}

afterEach(() => {
  if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB)
})

describe('DB schema', () => {
  it('inserts and retrieves a subject', () => {
    const db = makeDb()
    db.prepare('INSERT INTO subjects (name) VALUES (?)').run('JAVA')
    const row = db.prepare('SELECT name FROM subjects WHERE name = ?').get('JAVA') as { name: string }
    expect(row.name).toBe('JAVA')
    db.close()
  })

  it('foreign key constraint rejects invalid subject_id', () => {
    const db = makeDb()
    expect(() => {
      db.prepare(
        'INSERT INTO quiz_questions (subject_id, year, question_no, question) VALUES (?,?,?,?)'
      ).run(999, '2019', 1, '테스트 문제')
    }).toThrow()
    db.close()
  })
})
