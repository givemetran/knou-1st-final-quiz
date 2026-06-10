import { describe, it, expect } from 'vitest'
import { parseSummary } from '../setup/parser/summary.js'
import fs from 'fs'
import path from 'path'
import os from 'os'

function writeTempFile(content: string): string {
  const file = path.join(os.tmpdir(), `test-${Date.now()}.md`)
  fs.writeFileSync(file, content, 'utf-8')
  return file
}

describe('parseSummary', () => {
  it('단일 파일 — title을 첫 # 헤딩에서 추출', () => {
    const f = writeTempFile('# Java 1강\n\n내용입니다.')
    const result = parseSummary(f)
    expect(result).toHaveLength(1)
    expect(result[0].title).toBe('Java 1강')
    expect(result[0].section_order).toBe(0)
    fs.unlinkSync(f)
  })

  it('splitByHeading=true — # 헤딩마다 분할', () => {
    const content = `# 1장 집합론\n\n내용1\n\n# 2장 명제논리\n\n내용2`
    const f = writeTempFile(content)
    const result = parseSummary(f, true)
    expect(result).toHaveLength(2)
    expect(result[0].title).toBe('1장 집합론')
    expect(result[1].title).toBe('2장 명제논리')
    expect(result[1].section_order).toBe(1)
    fs.unlinkSync(f)
  })

  it('이미지 경로 그대로 보존', () => {
    const f = writeTempFile('# 강의\n\n![설명](/images/q1.png)\n\n텍스트')
    const result = parseSummary(f)
    expect(result[0].content).toContain('/images/q1.png')
    fs.unlinkSync(f)
  })
})
