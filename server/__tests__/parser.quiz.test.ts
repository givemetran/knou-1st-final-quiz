import { describe, it, expect } from 'vitest'
import { parseQuiz } from '../setup/parser/quiz.js'
import fs from 'fs'
import path from 'path'
import os from 'os'

function writeTempQuiz(content: string): string {
  const f = path.join(os.tmpdir(), `quiz-${Date.now()}-${Math.random().toString(36).slice(2)}.md`)
  fs.writeFileSync(f, content, 'utf-8')
  return f
}

describe('admonition 포맷 (JAVA/알고리즘)', () => {
  it('??? success 블록에서 정답 추출', () => {
    const md = `
### 문제 36. 배열 선언

**배열을 사용하는 다음 문장 중 올바른 것은?**

① int[] a = new int[10];
② int b[] = { { 1, 2 } };
③ int[] c; c = { 1, 2 };
④ int[][] d = new int[10];

??? success "정답: ①"
    배열 초기화 설명입니다.
`
    const f = writeTempQuiz(md)
    const result = parseQuiz(f)
    expect(result.length).toBeGreaterThan(0)
    expect(result[0].answer).toBe(1)
    expect(result[0].question_no).toBe(36)
    fs.unlinkSync(f)
  })
})

describe('OS 포맷 (운영체제)', () => {
  it('**선택지:** + **정답:** 파싱', () => {
    const md = `
### Q36. 프로세스 동기화

**문제:** 프로세스 동기화에 대한 설명 중 바르지 않은 것은?

**선택지:**
① 2개 이상의 프로세스에 대한 처리순서를 결정
② 동시에 사용할 수 없는 공유자원이 있는 경우 필요
③ 한 프로세스의 처리 결과에 따라 다른 프로세스가 영향받음
④ 한 프로세스 내의 프로그램 문장 사이의 처리순서를 결정

**정답:** ④ 한 프로세스 내의 프로그램 문장

**해설:** 동기화는 프로세스 간(間) 조율이다.
`
    const f = writeTempQuiz(md)
    const result = parseQuiz(f)
    expect(result.length).toBeGreaterThan(0)
    expect(result[0].answer).toBe(4)
    expect(result[0].choices[0]).toBeTruthy()
    expect(result[0].explanation).toContain('동기화')
    fs.unlinkSync(f)
  })
})

describe('DB 불릿 포맷 (데이터베이스 2019)', () => {
  it('- ① ... ✅ 패턴 파싱', () => {
    const md = `
### 1번. 파일 처리 시스템은?

DBMS 이전 방식은?

- ① 문서 관리 시스템
- ② **파일 처리 시스템** ✅
- ③ 데이터베이스 관리 시스템
- ④ 분산 파일 시스템

**정답: ② 파일 처리 시스템**

파일 처리 시스템 설명
`
    const f = writeTempQuiz(md)
    const result = parseQuiz(f)
    expect(result.length).toBeGreaterThan(0)
    expect(result[0].answer).toBe(2)
    expect(result[0].choices[1]).toContain('파일 처리 시스템')
    fs.unlinkSync(f)
  })
})

describe('이산수학 포맷', () => {
  it('> **[정답] X** 파싱', () => {
    const md = `
## 37번

**문제:** 다음 중 명제인 것은?

① 2x - 6 = 0 　② 교실 안이 참 덥다. 　③ 해는 동쪽에서 뜬다. 　④ 오늘 기말시험 잘 보세요.

> **[정답] ③**

### 핵심 개념
명제란 참 또는 거짓을 판별할 수 있는 평서문이다.
`
    const f = writeTempQuiz(md)
    const result = parseQuiz(f)
    expect(result.length).toBeGreaterThan(0)
    expect(result[0].answer).toBe(3)
    expect(result[0].question_no).toBe(37)
    expect(result[0].explanation).toContain('명제')
    fs.unlinkSync(f)
  })
})

describe('has_image 감지', () => {
  it('이미지 마크다운 포함 시 has_image=1', () => {
    const md = `
### Q1. 그림 문제

![트리](/images/tree.png)

**선택지:**
① A
② B
③ C
④ D

**정답:** ①

**해설:** A가 정답
`
    const f = writeTempQuiz(md)
    const result = parseQuiz(f)
    expect(result.length).toBeGreaterThan(0)
    expect(result[0].has_image).toBe(1)
    fs.unlinkSync(f)
  })
})
