# 방통대 기말 스터디 앱 설계 스펙

**날짜:** 2026-06-10  
**스택:** React + Vite (TypeScript) + Node.js/Express + SQLite (better-sqlite3)  
**목적:** 방통대 1학기 기말고사 대비 — 퀴즈 모드 + 요약 열람, 주로 모바일에서 접근

---

## 1. 과목 및 파일 구조

| 과목 | 요약 경로 | 퀴즈 파일 |
|---|---|---|
| JAVA | `JAVA/docs/N강.md` | `JAVA/docs/기출/기출_2018.md`, `기출_2019.md` |
| 데이터베이스 | `데이터베이스/docs/N강.md`, `docs/summary/partN.md`, 루트 `db_*.md` | `데이터베이스/데이터베이스_선택지추가.md`(2018, 선택지 완비판 우선), `데이터베이스/docs/기출/기출_2019.md` |
| 알고리즘 | `알고리즘/docs/N강.md`, 루트 `algo_*.md` 등, `기출 및 용어정리/algorithm_terms_guide.md` | `알고리즘/기출 및 용어정리/알고리즘_1장_시험대비.md`, `algorithm_ch02_sorting.md` |
| 운영체제 | `운영체제/docs/partN/chapN.md` | `운영체제/docs/기출/기출_2018.md`, `기출_2019.md` |
| 인공지능 | `인공지능/docs/N강.md`, 루트 `ai_*.md` | `인공지능/docs/기출/2018_2학기.md`, `2019_2학기.md` |
| 이산수학 | `이산수학/discrete_math_final.md` (섹션 단위 분할) | `이산수학/이산수학_기출문제_해설.md`, `이산수학_2019_1학기_36-60번_해설.md` |

**루트 경로:** `C:\Users\suhun.kim\OneDrive - HOSTWAY\바탕 화면\Dev\방통대 1학기 기말`

---

## 2. 프로젝트 디렉토리 구조

```
project-root/   (앱 코드, md 루트와 별도 폴더)
├── server/
│   ├── index.ts
│   ├── db.ts
│   ├── routes/
│   │   ├── subjects.ts
│   │   ├── quizzes.ts
│   │   └── summaries.ts
│   └── setup/
│       ├── index.ts
│       ├── seed.ts
│       └── parser/
│           ├── quiz.ts
│           └── summary.ts
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.tsx
│   │   │   ├── QuizPage.tsx
│   │   │   └── SummaryPage.tsx
│   │   ├── components/
│   │   │   ├── QuizCard.tsx
│   │   │   ├── SummaryViewer.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── ProgressBar.tsx
│   │   ├── hooks/
│   │   │   ├── useQuiz.ts
│   │   │   └── useSwipe.ts
│   │   └── main.tsx
│   ├── index.html
│   └── vite.config.ts
├── public/
│   └── images/       # 문제 이미지 — 코드 수정 없이 추가 가능
├── study.db
├── package.json
└── tsconfig.json
```

---

## 3. 실행 스크립트

| 명령 | 동작 |
|---|---|
| `npm run setup` | md 파싱 → `study.db` 생성/갱신 |
| `npm run dev` | concurrently: Vite(5173) + Express(3001), Vite proxy `/api/*` → 3001 |
| `npm run build` | Vite 빌드 → `dist/` |
| `npm run start` | Express가 `dist/` static + API, 포트 3000 |

---

## 4. SQLite 스키마

```sql
CREATE TABLE subjects (
  id   INTEGER PRIMARY KEY,
  name TEXT UNIQUE  -- 'JAVA', '데이터베이스', '알고리즘', '운영체제', '인공지능', '이산수학'
);

CREATE TABLE summaries (
  id            INTEGER PRIMARY KEY,
  subject_id    INTEGER REFERENCES subjects(id),
  file_path     TEXT,
  title         TEXT,
  content       TEXT,   -- 전체 마크다운 (이미지 경로 그대로 유지)
  section_order INTEGER DEFAULT 0
);

CREATE TABLE quiz_questions (
  id          INTEGER PRIMARY KEY,
  subject_id  INTEGER REFERENCES subjects(id),
  year        TEXT,          -- '2018', '2019', '시험대비' 등
  question_no INTEGER,
  question    TEXT,
  choice1     TEXT,
  choice2     TEXT,
  choice3     TEXT,
  choice4     TEXT,
  choice5     TEXT,          -- NULL 허용 (4지선다면 비움)
  answer      INTEGER,       -- 1~5
  explanation TEXT,
  has_image   INTEGER DEFAULT 0
);

CREATE TABLE quiz_attempts (
  id           INTEGER PRIMARY KEY,
  question_id  INTEGER REFERENCES quiz_questions(id),
  is_correct   INTEGER,      -- 1 or 0
  attempted_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## 5. API 엔드포인트

| Method | Path | 설명 |
|---|---|---|
| GET | `/api/subjects` | 과목 목록 |
| GET | `/api/subjects/:id/years` | 과목의 연도 목록 |
| GET | `/api/quizzes?subject=&year=&shuffle=` | 퀴즈 문제 목록 |
| GET | `/api/summaries?subject=` | 요약 문서 목록 (title, id만) |
| GET | `/api/summaries/:id` | 요약 단건 (content 포함) |
| POST | `/api/attempts` | 퀴즈 답 제출 및 기록 |
| GET | `/api/attempts/wrong?subject=` | 틀린 문제 목록 |
| GET | `/api/stats` | 과목별 진도율 (홈 대시보드용) |

---

## 6. 퀴즈 파서 — 5가지 패턴 + fallback

| 패턴 ID | 인식 조건 | 해당 과목 |
|---|---|---|
| `admonition` | `??? success "정답:` 포함 | JAVA, 알고리즘 |
| `keyword` | `**선택지:**` + `**정답:**` 포함 | 운영체제 |
| `table-bold` | 표 셀 안에 `**④ ...** ` 형태의 정답 | 데이터베이스(신) |
| `blockquote` | `> **[정답]` 포함 | 이산수학 |
| `checkmark` | `**✅ 정답:**` 포함 | 인공지능 |
| `fallback` | 위 모두 불해당 | 문제+해설만 저장, choice1~4 NULL, answer NULL |

**공통 추출 로직:**
- `## N번` 또는 `### 문제 N` 또는 `### QN.` 등 섹션 헤더로 문제 경계 감지
- 정답 번호는 ①→1, ②→2, ③→3, ④→4, ⑤→5 또는 숫자 그대로 변환
- 이미지 `![...](...) ` 포함 시 `has_image=1`
- 이산수학 `discrete_math_final.md`는 `# 헤딩` 기준으로 섹션 분할 후 summaries에 저장

---

## 7. 프론트엔드 페이지 설계

### Home (/)
- 과목 카드 그리드 (6개)
- 각 카드에 퀴즈 진도율 표시 (풀었음/전체, 정답률%)
- 퀴즈 모드 / 요약 모드 진입 버튼

### QuizPage (/quiz/:subjectId)
- 연도 선택 (2018 / 2019 / 전체 합산)
- 모드 선택: 순서대로 / 셔플 / 오답만
- 문제 표시: 문제 본문 + 이미지(있으면) + 선택지 버튼
  - 선택지 없는 문제(fallback): Q&A 플립 카드
- 제출 → 정오 표시 → 해설 토글
- 진행 표시 (3/20)
- 모바일 좌우 스와이프로 이전/다음

### SummaryPage (/summary/:subjectId)
- 좌: 목차 사이드바 (모바일: 드로어)
- 우: 마크다운 렌더링 (remark-gfm + rehype-katex)
- 이미지: `/images/` static 경로 자동 서빙

---

## 8. 추가 제안 기능 (설계에 포함)

| 기능 | 구현 방식 |
|---|---|
| 홈 진도율 대시보드 | `quiz_attempts` 집계, `/api/stats` |
| 오답노트 모드 | `quiz_attempts`에서 `is_correct=0` 필터 |
| 전체 검색 | SQLite `LIKE` 쿼리, `/api/search?q=` |
| 스와이프 제스처 | `useSwipe` hook (touchstart/touchend) |
| 연도 합산 모드 | `year=all` 파라미터로 전체 조회 |

---

## 9. 이미지 처리

- Express: `app.use('/images', express.static('public/images'))`
- 퀴즈 md 파일에서 `![설명](/images/파일명.png)` 형태로 참조
- 파서는 이미지 태그 발견 시 `has_image=1`, 경로는 content에 그대로 보존
- 이미지 추가 시 `public/images/`에 파일만 복사하면 코드 수정 불필요

---

## 10. 비기능 요구사항

- 모바일 우선 반응형 (Tailwind, breakpoint sm 기준)
- 다크모드: `prefers-color-scheme` + 수동 토글, Tailwind `dark:` prefix
- 포트 3000 단일 노출 (포트포워딩 1개)
- 한글 파일명/경로: Node.js `fs` + `path` 표준 처리, Windows `\` 구분자 대응
