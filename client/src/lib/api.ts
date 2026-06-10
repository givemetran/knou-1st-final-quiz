import type { Subject, Summary, QuizQuestion, SubjectStats, SearchResult } from './types'

const BASE = '/api'

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) throw new Error(`API ${path}: ${res.status}`)
  return res.json()
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`API ${path}: ${res.status}`)
  return res.json()
}

export const api = {
  subjects: {
    list: () => get<Subject[]>('/subjects'),
    years: (id: number) => get<string[]>(`/subjects/${id}/years`),
  },
  quizzes: {
    list: (params: {
      subject_id?: number
      year?: string
      shuffle?: boolean
      wrong_only?: boolean
    }) => {
      const q = new URLSearchParams()
      if (params.subject_id != null) q.set('subject_id', String(params.subject_id))
      if (params.year) q.set('year', params.year)
      if (params.shuffle) q.set('shuffle', 'true')
      if (params.wrong_only) q.set('wrong_only', 'true')
      return get<QuizQuestion[]>(`/quizzes?${q}`)
    },
    recordAttempt: (question_id: number, is_correct: boolean) =>
      post<{ id: number }>('/quizzes/attempts', { question_id, is_correct }),
    wrong: (subject_id?: number) => {
      const q = subject_id != null ? `?subject_id=${subject_id}` : ''
      return get<QuizQuestion[]>(`/quizzes/attempts/wrong${q}`)
    },
  },
  summaries: {
    list: (subject_id?: number) => {
      const q = subject_id != null ? `?subject_id=${subject_id}` : ''
      return get<Summary[]>(`/summaries${q}`)
    },
    get: (id: number) => get<Summary>(`/summaries/${id}`),
  },
  stats: {
    list: () => get<SubjectStats[]>('/stats'),
  },
  search: (q: string, subject_id?: number) => {
    const params = new URLSearchParams({ q })
    if (subject_id != null) params.set('subject_id', String(subject_id))
    return get<SearchResult>(`/search?${params}`)
  },
}
