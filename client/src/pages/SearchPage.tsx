import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { api } from '../lib/api'
import type { SearchResult } from '../lib/types'

export default function SearchPage() {
  const [params] = useSearchParams()
  const q = params.get('q') ?? ''
  const [result, setResult] = useState<SearchResult | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!q || q.length < 2) return
    setLoading(true)
    api.search(q).then(setResult).finally(() => setLoading(false))
  }, [q])

  if (!q) return (
    <div className="text-center text-gray-400 mt-20">검색어를 입력하세요</div>
  )

  if (loading) return (
    <div className="text-center text-gray-400 mt-20">검색 중...</div>
  )

  const totalCount = (result?.quizzes.length ?? 0) + (result?.summaries.length ?? 0)

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-xl font-bold mb-1">"{q}" 검색 결과</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
        {totalCount}건 ({result?.quizzes.length ?? 0}개 문제, {result?.summaries.length ?? 0}개 요약)
      </p>

      {result?.summaries && result.summaries.length > 0 && (
        <section className="mb-6">
          <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
            요약 ({result.summaries.length})
          </h2>
          <div className="space-y-2">
            {result.summaries.map(s => (
              <Link
                key={s.id}
                to={`/summary/${s.subject_id}`}
                className="block p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-blue-400 transition-colors"
              >
                <p className="font-medium text-sm">{s.title}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{s.subject_name}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {result?.quizzes && result.quizzes.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
            문제 ({result.quizzes.length})
          </h2>
          <div className="space-y-2">
            {result.quizzes.map(q => (
              <Link
                key={q.id}
                to={`/quiz/${q.subject_id}`}
                className="block p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-blue-400 transition-colors"
              >
                <p className="text-sm leading-relaxed line-clamp-2">{q.question}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {q.subject_name} · {q.year}년 · {q.question_no}번
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {totalCount === 0 && (
        <div className="text-center text-gray-400 mt-12">
          <p className="text-4xl mb-3">🔍</p>
          <p>검색 결과가 없습니다</p>
        </div>
      )}
    </div>
  )
}
