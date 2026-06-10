export interface SubjectConfig {
  name: string
  summaryGlobs: string[]
  quizGlobs: string[]
  quizYearOverrides?: Record<string, string>
  splitSummaryByHeading?: boolean
}

export const SUBJECTS: SubjectConfig[] = [
  {
    name: 'JAVA',
    summaryGlobs: ['JAVA/docs/*.md'],
    quizGlobs: ['JAVA/docs/기출/*.md'],
  },
  {
    name: '데이터베이스',
    summaryGlobs: [
      '데이터베이스/docs/*.md',
      '데이터베이스/docs/summary/*.md',
      '데이터베이스/db_*.md',
    ],
    quizGlobs: [
      '데이터베이스/데이터베이스_선택지추가.md',
      '데이터베이스/docs/기출/기출_2019.md',
    ],
    quizYearOverrides: {
      '데이터베이스_선택지추가.md': '2018',
    },
  },
  {
    name: '알고리즘',
    summaryGlobs: [
      '알고리즘/docs/*.md',
      '알고리즘/algo_*.md',
      '알고리즘/lecture*.md',
      '알고리즘/lec*.md',
      '알고리즘/기출 및 용어정리/algorithm_terms_guide.md',
    ],
    quizGlobs: [
      '알고리즘/기출 및 용어정리/알고리즘_1장_시험대비.md',
      '알고리즘/기출 및 용어정리/algorithm_ch02_sorting.md',
    ],
    quizYearOverrides: {
      '알고리즘_1장_시험대비.md': '시험대비',
      'algorithm_ch02_sorting.md': '시험대비',
    },
  },
  {
    name: '운영체제',
    summaryGlobs: [
      '운영체제/docs/part*/*.md',
      '운영체제/os_chap*.md',
    ],
    quizGlobs: ['운영체제/docs/기출/*.md'],
  },
  {
    name: '인공지능',
    summaryGlobs: [
      '인공지능/docs/*.md',
      '인공지능/ai_*.md',
      '인공지능/11강*.md',
      '인공지능/ai_1[2-9]강*.md',
    ],
    quizGlobs: ['인공지능/docs/기출/*.md'],
  },
  {
    name: '이산수학',
    summaryGlobs: ['이산수학/discrete_math_final.md'],
    quizGlobs: [
      '이산수학/이산수학_기출문제_해설.md',
      '이산수학/이산수학_2019_1학기_36-60번_해설.md',
    ],
    quizYearOverrides: {
      '이산수학_기출문제_해설.md': '기출',
      '이산수학_2019_1학기_36-60번_해설.md': '2019',
    },
    splitSummaryByHeading: true,
  },
]
