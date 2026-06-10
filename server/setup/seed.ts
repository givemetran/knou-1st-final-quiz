import path from 'path'
import { glob } from 'glob'
import Database from 'better-sqlite3'
import { SUBJECTS, SubjectConfig } from './subjects.js'
import { parseSummary } from './parser/summary.js'
import { parseQuiz, detectYearFromPath } from './parser/quiz.js'
import { STUDY_ROOT } from '../config.js'

export async function seed(db: Database.Database): Promise<void> {
  db.exec('DELETE FROM quiz_attempts; DELETE FROM quiz_questions; DELETE FROM summaries; DELETE FROM subjects;')

  const insertSubject = db.prepare('INSERT OR IGNORE INTO subjects (name) VALUES (?)')
  const getSubjectId = db.prepare<[string], { id: number }>('SELECT id FROM subjects WHERE name = ?')

  const insertSummary = db.prepare(`
    INSERT INTO summaries (subject_id, file_path, title, content, section_order)
    VALUES (?, ?, ?, ?, ?)
  `)

  const insertQuiz = db.prepare(`
    INSERT INTO quiz_questions
      (subject_id, year, question_no, question, choice1, choice2, choice3, choice4, choice5, answer, explanation, has_image)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  for (const subject of SUBJECTS) {
    insertSubject.run(subject.name)
    const row = getSubjectId.get(subject.name)
    if (!row) continue
    const subjectId = row.id

    // 요약 파일
    const summaryFiles = await resolveGlobs(subject.summaryGlobs)
    for (const filePath of summaryFiles) {
      try {
        const sections = parseSummary(filePath, subject.splitSummaryByHeading)
        for (const s of sections) {
          insertSummary.run(subjectId, s.file_path, s.title, s.content, s.section_order)
        }
        console.log(`  [summary] ${path.relative(STUDY_ROOT, filePath)} → ${sections.length}섹션`)
      } catch (e) {
        console.warn(`  [skip summary] ${path.basename(filePath)}: ${(e as Error).message}`)
      }
    }

    // 퀴즈 파일
    const quizFiles = await resolveGlobs(subject.quizGlobs)
    for (const filePath of quizFiles) {
      try {
        const fileName = path.basename(filePath)
        const yearOverride = subject.quizYearOverrides?.[fileName]
        const year = detectYearFromPath(filePath, yearOverride)
        const questions = parseQuiz(filePath, year)
        for (const q of questions) {
          insertQuiz.run(
            subjectId, year, q.question_no, q.question,
            q.choices[0] ?? null, q.choices[1] ?? null, q.choices[2] ?? null,
            q.choices[3] ?? null, q.choices[4] ?? null,
            q.answer, q.explanation, q.has_image
          )
        }
        console.log(`  [quiz]    ${path.relative(STUDY_ROOT, filePath)} → ${questions.length}문제 (${year})`)
      } catch (e) {
        console.warn(`  [skip quiz] ${path.basename(filePath)}: ${(e as Error).message}`)
      }
    }
  }
}

async function resolveGlobs(globs: string[]): Promise<string[]> {
  const files: string[] = []
  for (const pattern of globs) {
    const matches = await glob(pattern, {
      cwd: STUDY_ROOT,
      absolute: true,
      windowsPathsNoEscape: true,
    })
    files.push(...matches)
  }
  // 중복 제거
  return [...new Set(files)]
}
