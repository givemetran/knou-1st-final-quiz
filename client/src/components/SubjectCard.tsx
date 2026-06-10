import { Link } from 'react-router-dom'
import type { SubjectStats } from '../lib/types'
import ProgressBar from './ProgressBar'

const SUBJECT_COLORS: Record<string, string> = {
  'JAVA': 'from-orange-400 to-red-500',
  '데이터베이스': 'from-blue-400 to-blue-600',
  '알고리즘': 'from-green-400 to-emerald-600',
  '운영체제': 'from-purple-400 to-purple-600',
  '인공지능': 'from-pink-400 to-rose-500',
  '이산수학': 'from-yellow-400 to-amber-500',
}

interface Props {
  stats: SubjectStats
}

export default function SubjectCard({ stats }: Props) {
  const gradient = SUBJECT_COLORS[stats.subject_name] ?? 'from-gray-400 to-gray-600'
  const { attempted, total_questions, correct, accuracy } = stats

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow">
      <div className={`h-2 bg-gradient-to-r ${gradient}`} />
      <div className="p-5">
        <h3 className="font-bold text-lg mb-1">{stats.subject_name}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
          문제 {total_questions}개 · 풀이 {attempted}개 · 정답률 {accuracy}%
        </p>
        <ProgressBar value={attempted} max={total_questions} className="mb-4" />
        <div className="flex gap-2">
          <Link
            to={`/quiz/${stats.subject_id}`}
            className="flex-1 text-center py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
          >
            퀴즈
          </Link>
          <Link
            to={`/summary/${stats.subject_id}`}
            className="flex-1 text-center py-2 px-3 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm font-medium transition-colors"
          >
            요약
          </Link>
        </div>
        {attempted > 0 && (
          <p className="mt-2 text-xs text-center text-gray-400 dark:text-gray-500">
            정답 {correct} / 시도 {attempted}
          </p>
        )}
      </div>
    </div>
  )
}
