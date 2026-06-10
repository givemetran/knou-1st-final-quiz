import Database from 'better-sqlite3'
import { DB_PATH } from './config.js'

let _db: Database.Database | null = null

export function getDb(): Database.Database {
  if (_db) return _db
  _db = new Database(DB_PATH)
  _db.pragma('journal_mode = WAL')
  _db.pragma('foreign_keys = ON')
  initSchema(_db)
  return _db
}

function initSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS subjects (
      id   INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL
    );

    CREATE TABLE IF NOT EXISTS summaries (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id    INTEGER NOT NULL REFERENCES subjects(id),
      file_path     TEXT NOT NULL,
      title         TEXT NOT NULL,
      content       TEXT NOT NULL,
      section_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS quiz_questions (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id  INTEGER NOT NULL REFERENCES subjects(id),
      year        TEXT NOT NULL,
      question_no INTEGER NOT NULL,
      question    TEXT NOT NULL,
      choice1     TEXT,
      choice2     TEXT,
      choice3     TEXT,
      choice4     TEXT,
      choice5     TEXT,
      answer      INTEGER,
      explanation TEXT,
      has_image   INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS quiz_attempts (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id  INTEGER NOT NULL REFERENCES quiz_questions(id),
      is_correct   INTEGER NOT NULL,
      attempted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `)
}
