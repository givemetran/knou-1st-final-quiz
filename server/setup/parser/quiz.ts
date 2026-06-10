import fs from 'fs'
import path from 'path'
import { ParsedQuestion } from '../../types.js'

// 원문자 → 숫자
const CIRCLE_MAP: Record<string, number> = {
  '①': 1, '②': 2, '③': 3, '④': 4, '⑤': 5,
}

function circleToNum(s: string): number | null {
  for (const [k, v] of Object.entries(CIRCLE_MAP)) {
    if (s.startsWith(k)) return v
  }
  const numMatch = s.match(/^(\d)[.)]\s/)
  if (numMatch) return parseInt(numMatch[1])
  return null
}

function hasImage(text: string): number {
  return /!\[.*?\]\(.*?\)|\[그림|\[이미지|그림\s*필요|이미지\s*필요/.test(text) ? 1 : 0
}

// ─── 포맷 감지 ────────────────────────────────────────────
type QuizFormat = 'admonition' | 'os' | 'db-table' | 'db-bullet' | 'discrete' | 'ai' | 'fallback'

function detectFormat(content: string): QuizFormat {
  if (content.includes('??? success')) return 'admonition'
  if (content.includes('**선택지:**')) return 'os'
  if (content.includes('**[정답]')) return 'discrete'
  if (/✅\s*정답/.test(content)) return 'ai'
  if (/^-\s*[①②③④⑤]/m.test(content)) return 'db-bullet'
  if (/\|[^|\n]*[①②③④⑤]/.test(content)) return 'db-table'
  return 'fallback'
}

// ─── 문제 블록 분할 ───────────────────────────────────────
function splitBlocks(content: string, format: QuizFormat): string[] {
  if (format === 'admonition') {
    const parts = content.split(/(?=^#{3,4}\s)/m).filter(b => b.trim())
    return parts.length > 1 ? parts : [content]
  }
  // ## 문제 N / ## NN번 / ### Q36. / ## 문제 1 — topic / ### 5동-11. / #### 5동-16.
  const parts = content.split(
    /(?=^#{2,4}\s+(?:(?:문제|Q)\s*)?\d+(?:[가-힣]*-\d+)?[번.호]?\s*(?:[.。—–]|$))/m
  ).filter(b => b.trim())
  return parts.length > 1 ? parts : [content]
}

// ─── 헬퍼: 문제 본문 추출 ─────────────────────────────────
function extractQuestion(block: string): string {
  const lines = block.split('\n')
  const contentLines: string[] = []
  let started = false
  let headingCount = 0
  for (const line of lines) {
    if (/^#{2,4}/.test(line)) {
      headingCount++
      if (headingCount > 1) break
      started = true
      continue
    }
    if (!started) continue
    const stripped = line.trim().replace(/^>\s*/, '')
    // 이미지 플레이스홀더 줄 건너뜀
    if (/^📷\s*\*{0,2}\[|^\[그림\s*필요\]|^\[이미지/.test(stripped)) continue
    // 원문자 선택지 패턴
    if (/^[①②③④⑤]|^-\s*[①②③④⑤]|\|\s*\*{0,2}[①②③④⑤]|\?\?\?|^```/.test(stripped)) break
    // 볼드 접두 원문자 (알고리즘: > **① choice**)
    if (/^\*+[①②③④⑤]/.test(stripped)) break
    // AI 포맷 선택지/정답 마커
    if (/^\*\*📝|^📝\s*\*\*/.test(stripped)) break
    if (/^\*\*✅/.test(stripped)) break
    // 기존 키워드 마커
    if (/^\*\*(선택지|정답|해설):/.test(line)) break
    // 이미 내용이 있는 상태에서 표 행 등장 (선택지 표)
    if (/^\|/.test(stripped) && contentLines.some(l => l.trim().length > 2)) break
    // 번호 목록 선택지 (내용 없이 바로 1. 로 시작)
    if (/^[1-4]\.\s+/.test(stripped) && !contentLines.some(l => l.trim().length > 2)) break
    contentLines.push(line)
  }
  return contentLines.join('\n').trim()
    .replace(/^\*\*문제:\*\*\s*/m, '')
    .replace(/^>\s*/gm, '')
    .replace(/\*\*/g, '')
    .trim()
}

// ─── 헬퍼: 원문자 선택지 추출 ────────────────────────────
function extractCircleChoices(text: string): Array<string | null> {
  const choices: Array<string | null> = Array(5).fill(null)
  const inlineMatch = [...text.matchAll(/([①②③④⑤])\s*([^①②③④⑤\n]{1,80})/g)]
  if (inlineMatch.length >= 2) {
    for (const m of inlineMatch) {
      const num = circleToNum(m[1])
      if (num && !choices[num - 1]) choices[num - 1] = m[2]
        .replace(/\*+/g, '')
        .replace(/　/g, ' ')
        .replace(/\|/g, '')
        .replace(/\s*\/\s*$/, '')
        .replace(/\\?\].*$/, '')
        .trim()
    }
    return choices
  }
  const lineMatches = [...text.matchAll(/([①②③④⑤])\s+([^\n①②③④⑤]+)/g)]
  for (const m of lineMatches) {
    const num = circleToNum(m[1])
    if (num && !choices[num - 1]) choices[num - 1] = m[2].trim()
  }
  return choices
}

function extractTableChoices(text: string): Array<string | null> {
  const choices: Array<string | null> = Array(5).fill(null)
  const tableRow = text.match(/\|([^|\n]*[①②③④⑤][^|\n]*\|){2,}/)
  if (tableRow) {
    const cells = tableRow[0].split('|').filter(c => c.trim())
    for (const cell of cells) {
      const trimmed = cell.trim()
      const circleMatch = trimmed.match(/^[*\s]*([①②③④⑤])(.+)$/)
      if (circleMatch) {
        const num = circleToNum(circleMatch[1])
        if (num) choices[num - 1] = circleMatch[2].replace(/\*+/g, '').replace(/✅/g, '').trim()
      }
    }
    if (choices.some(Boolean)) return choices
  }
  const verticalRows = [...text.matchAll(/^\|\s*\*{0,2}([①②③④⑤])\*{0,2}\s*\|\s*([^|\n]+)/gm)]
  if (verticalRows.length >= 2) {
    for (const m of verticalRows) {
      const num = circleToNum(m[1])
      if (num) {
        const choiceText = m[2].replace(/\*+/g, '').replace(/✅/g, '').trim()
        // 판정 기호만 있는 행 제외 (| ① | ✅ 정답 | reason | 같은 패턴)
        if (choiceText && !/^[❌⭕×○\s]+$/.test(choiceText) && choiceText.length > 1) {
          choices[num - 1] = choiceText
        }
      }
    }
    if (choices.some(Boolean)) return choices
  }
  return Array(4).fill(null)
}

function extractNumberedChoices(text: string): Array<string | null> {
  const choices: Array<string | null> = Array(4).fill(null)
  const matches = [...text.matchAll(/^(\d)\.\s+([^\n]+)/gm)]
  for (const m of matches) {
    const idx = parseInt(m[1]) - 1
    if (idx >= 0 && idx < 5) choices[idx] = m[2].replace(/\s*✅$/, '').replace(/\*+/g, '').trim()
  }
  return choices.some(Boolean) ? choices : Array(4).fill(null)
}

function extractAnswer(block: string): number | null {
  const patterns = [
    /\*\*정답:\*\*\s*([①②③④⑤\d])/,
    /\*\*정답:\s*([①②③④⑤\d])/,
    /\*\*정답\*\*:\s*([①②③④⑤\d])/,
    /정답:\s*([①②③④⑤\d])/,
    />\s*\*\*\[정답\]\s*([①②③④⑤\d])/,
    /✅\s*정답:?\s*([①②③④⑤\d])/,
    /\*\*✅ 정답:\*\*\s*([①②③④⑤\d])/,
    /\?\?\? success "정답:\s*([①②③④⑤\d])/,
    /^\|\s*\*\*([①②③④⑤])\*\*[^\n]*✅/m,
    /\\?\[정답:\s*([①②③④⑤\d])/,
  ]
  for (const pat of patterns) {
    const m = block.match(pat)
    if (m) {
      const n = circleToNum(m[1])
      if (n !== null) return n
      const num = parseInt(m[1])
      if (!isNaN(num) && num >= 1 && num <= 5) return num
    }
  }
  return null
}

function extractExplanation(block: string, format: QuizFormat): string | null {
  if (format === 'admonition') {
    const m = block.match(/\?\?\? success[^\n]*\n([\s\S]+?)(?=\n---|\n#{2,}|\n\*\*Q\d+\.|\n\?\?\? success|$)/)
    return m ? m[1].trim() : null
  }
  if (format === 'os') {
    const m = block.match(/\*\*해설:\*\*\s*([\s\S]+?)(?=\n---|\n#{2,}|$)/)
    return m ? m[1].trim() : null
  }
  if (format === 'db-table') {
    const m = block.match(/###\s*💡[^\n]*\n([\s\S]+?)(?=\n##|\n---|\n###\s*💡|$)/)
      || block.match(/\*\*해설\*\*\s*\n+([\s\S]+?)(?=\n##|\n---|\n###|$)/)
      || block.match(/\*\*정답[^*\n]*\*\*\n+([\s\S]+?)(?=\n##|\n###|\n---|$)/)
    return m ? m[1].trim() : null
  }
  if (format === 'discrete') {
    const m = block.match(/###\s*핵심 개념\s*([\s\S]+?)(?=\n##|\n---|\n###\s*핵심|$)/)
    return m ? m[1].trim() : null
  }
  // ai, db-bullet, fallback
  const m = block.match(/(?:\*\*정답[^*\n]*\*\*|✅[^\n]*정답[^\n]*)\n+([\s\S]+?)(?=\n##|\n###|\n---|$)/)
  return m ? m[1].trim() : null
}

function extractQNo(block: string, idx: number): number {
  const firstHeading = block.match(/^(#{2,4}[^\n]+)/m)?.[1] ?? ''
  const headingPatterns = [
    /^#{2,4}\s+Q(\d+)\./,                              // ### Q36.
    /^#{2,4}\s+(?:문제\s+)?(\d+)[번.호]/,              // ### 문제 36. or ## 36번
    /^#{2,4}\s+(?:\S*-)?(\d+)[.。]\s/,                 // ### 5-4.  or ### 5동-11. (마지막 숫자)
    /^#{2,4}\s+(\d+)[.。]/,                            // ### 36.
    /^#{2,4}\s+(?:(?:문제|Q)\s*)?(\d+)\s*[~–—]/,      // ### 문제 49~50. / ## 문제 1 —
    /^####\s+\[.+?-(\d+)\]/,                           // #### [5동-5] or #### [8대-32]
  ]
  for (const p of headingPatterns) {
    const m = firstHeading.match(p)
    if (m) return parseInt(m[1])
  }
  const boldQ = block.match(/^\*\*Q(\d+)\./m)
  if (boldQ) return parseInt(boldQ[1])
  return idx + 1
}

// ─── 공통 헬퍼: 빈 질문 시 헤딩 폴백 ──────────────────────
function headingFallback(block: string): string {
  const headingLine = block.match(/^#{2,4}\s+(.+)$/m)?.[1] || ''
  return headingLine
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')  // [text](url) → text
    .replace(/^\[.+?\]\s*/, '')               // [태그] 접두어 제거
    .replace(/^(?:문제\s+)?(?:\S*-)?\d+[.。번]\s*/, '')  // "문제 N." / "5동-11." / "36번" 제거
    .replace(/^[—–]\s*/, '')                  // 선행 대시 제거
    .trim()
}

// ─── 포맷별 파서 ─────────────────────────────────────────

function parseAdmonitionBlock(block: string, idx: number): ParsedQuestion | null {
  if (!block.includes('??? success')) return null
  const answer = extractAnswer(block)
  const question_no = extractQNo(block, idx)
  const beforeAdmon = block.slice(0, block.indexOf('???')).trim()
  const choices = extractCircleChoices(beforeAdmon)
  let question = extractQuestion(block)
    .replace(/^\*\*(?:Q?\d+[.。)]\s*)?/, '')
    .replace(/\*+$/, '')
    .trim()
  if (!question) {
    const boldQ = beforeAdmon.match(/\*\*([^*\n]{10,200}[?？])\*\*/)
    if (boldQ) {
      question = boldQ[1].trim()
    } else {
      question = headingFallback(block)
    }
  }
  const explanation = extractExplanation(block, 'admonition')
  return { question_no, question: question || beforeAdmon.slice(0, 300), choices, answer, explanation, has_image: hasImage(block) }
}

function parseOsBlock(block: string, idx: number): ParsedQuestion | null {
  if (!block.includes('**선택지:**')) return null
  const question_no = extractQNo(block, idx)
  const question = extractQuestion(block)
  const choicesSection = block.match(/\*\*선택지:\*\*\s*([\s\S]*?)\n\n\*\*정답/)
  const choices = choicesSection ? extractCircleChoices(choicesSection[1]) : Array(4).fill(null)
  const answer = extractAnswer(block)
  const explanation = extractExplanation(block, 'os')
  return { question_no, question, choices, answer, explanation, has_image: hasImage(block) }
}

function parseDbTableBlock(block: string, idx: number): ParsedQuestion | null {
  const question_no = extractQNo(block, idx)
  let question = extractQuestion(block)
  if (!question) question = headingFallback(block)
  const tableChoices = extractTableChoices(block)
  const choices = tableChoices.some(Boolean) ? tableChoices
    : extractNumberedChoices(block).some(Boolean) ? extractNumberedChoices(block)
    : extractCircleChoices(block)
  const answer = extractAnswer(block)
  const explanation = extractExplanation(block, 'db-table')
  return { question_no, question, choices, answer, explanation, has_image: hasImage(block) }
}

function parseDbBulletBlock(block: string, idx: number): ParsedQuestion | null {
  const question_no = extractQNo(block, idx)
  const question = extractQuestion(block)
  const bulletChoices = [...block.matchAll(/^-\s*([①②③④⑤])\s*\*{0,2}([^✅\n*]{1,100})/gm)]
  let choices: Array<string | null> = Array(5).fill(null)
  for (const m of bulletChoices) {
    const num = circleToNum(m[1])
    if (num) choices[num - 1] = m[2].trim()
  }
  if (!choices.some(Boolean)) choices = extractTableChoices(block)
  const answer = extractAnswer(block)
  const explanation = extractExplanation(block, 'db-bullet')
  return { question_no, question, choices, answer, explanation, has_image: hasImage(block) }
}

function parseDiscreteBlock(block: string, idx: number): ParsedQuestion | null {
  if (!block.includes('[정답]')) return null
  const question_no = extractQNo(block, idx)
  const qMatch = block.match(/\*\*문제:\*\*\s*([\s\S]*?)(?=\n[①②③④⑤]|\n>|\n\*\*\[정답\])/)
  const question = qMatch ? qMatch[1].trim() : extractQuestion(block)
  const inlineChoiceLine = block.match(/①[^\n]*[②③④⑤]/)
  const choices = inlineChoiceLine
    ? extractCircleChoices(inlineChoiceLine[0])
    : extractCircleChoices(block)
  const answer = extractAnswer(block)
  const explanation = extractExplanation(block, 'discrete')
  return { question_no, question, choices, answer, explanation, has_image: hasImage(block) }
}

function parseAiBlock(block: string, idx: number): ParsedQuestion | null {
  const question_no = extractQNo(block, idx)
  let question = extractQuestion(block)
  if (!question) question = headingFallback(block)
  // 번호 목록(1. 2. 3. 4.) 우선, 부족하면 표, 그래도 없으면 원문자
  const numberedChoices = extractNumberedChoices(block)
  const tableChoices = extractTableChoices(block)
  const circleChoices = extractCircleChoices(block)
  let choices: Array<string | null>
  if (numberedChoices.some(Boolean)) {
    choices = numberedChoices
  } else if (tableChoices.filter(Boolean).length >= 3) {
    choices = tableChoices
  } else if (circleChoices.some(Boolean)) {
    choices = circleChoices
  } else {
    choices = tableChoices
  }
  const answer = extractAnswer(block)
  const explanation = extractExplanation(block, 'ai')
  return { question_no, question, choices, answer, explanation, has_image: hasImage(block) }
}

function parseFallbackBlock(block: string, idx: number): ParsedQuestion {
  const question_no = extractQNo(block, idx)
  let question = extractQuestion(block)
  if (!question) question = headingFallback(block)
  if (!question) question = block.slice(0, 200)
  const tableChoices = extractTableChoices(block)
  const numberedChoices = extractNumberedChoices(block)
  const circleChoices = extractCircleChoices(block)
  const choices = tableChoices.some(Boolean) ? tableChoices
    : numberedChoices.some(Boolean) ? numberedChoices
    : circleChoices.some(Boolean) ? circleChoices
    : Array(4).fill(null)
  const answer = extractAnswer(block)
  return {
    question_no,
    question,
    choices,
    answer,
    explanation: extractExplanation(block, 'fallback'),
    has_image: hasImage(block),
  }
}

// ─── 메인 엔트리 ──────────────────────────────────────────
export function parseQuiz(filePath: string, _yearHint?: string): ParsedQuestion[] {
  const content = fs.readFileSync(filePath, 'utf-8')
  const format = detectFormat(content)
  const blocks = splitBlocks(content, format)
  const results: ParsedQuestion[] = []

  blocks.forEach((block, idx) => {
    let parsed: ParsedQuestion | null = null
    switch (format) {
      case 'admonition': parsed = parseAdmonitionBlock(block, idx); break
      case 'os':         parsed = parseOsBlock(block, idx); break
      case 'db-table':   parsed = parseDbTableBlock(block, idx); break
      case 'db-bullet':  parsed = parseDbBulletBlock(block, idx); break
      case 'discrete':   parsed = parseDiscreteBlock(block, idx); break
      case 'ai':         parsed = parseAiBlock(block, idx); break
      default:           parsed = parseFallbackBlock(block, idx)
    }
    if (parsed
        && parsed.question.trim().length > 5
        && !parsed.question.trim().startsWith('|')  // 표 헤더를 질문으로 오인한 블록 제거
        && (parsed.answer !== null || parsed.choices.some(Boolean))) {
      results.push(parsed)
    }
  })

  return results
}

export function detectYearFromPath(filePath: string, override?: string): string {
  if (override) return override
  const name = filePath.replace(/\\/g, '/')
  if (/2019/.test(name)) return '2019'
  if (/2018/.test(name)) return '2018'
  if (/2020/.test(name)) return '2020'
  if (/시험대비/.test(name)) return '시험대비'
  return '기출'
}
