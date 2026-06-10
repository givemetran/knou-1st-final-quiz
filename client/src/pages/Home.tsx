import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import type { SubjectStats } from '../lib/types'
import SubjectCard from '../components/SubjectCard'

export default function Home() {
  const [stats, setStats] = useState<SubjectStats[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.stats.list().then(setStats).finally(() => setLoading(false))
  }, [])

  const total = stats.reduce((s, x) => s + x.total_questions, 0)
  const attempted = stats.reduce((s, x) => s + x.attempted, 0)
  const correct = stats.reduce((s, x) => s + x.correct, 0)
  const overallAccuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        불러오는 중...
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8 p-6 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl text-white">
        <h1 className="text-2xl font-bold mb-1">방통대 1학기 기말 대비</h1>
        <p className="text-blue-100 text-sm mb-4">총 {total}문제 · {stats.length}과목</p>
        {attempted > 0 && (
          <div className="bg-white/20 rounded-xl p-4">
            <div className="flex justify-between text-sm mb-2">
              <span>전체 진행률</span>
              <span className="font-bold">{overallAccuracy}% 정답</span>
            </div>
            <div className="h-2 bg-white/30 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all"
                style={{ width: `${Math.min(100, Math.round((attempted / total) * 100))}%` }}
              />
            </div>
            <p className="text-xs text-blue-100 mt-1">
              {attempted} / {total} 문제 풀이 완료
            </p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map(s => (
          <SubjectCard key={s.subject_id} stats={s} />
        ))}
      </div>
    </div>
  )
}
