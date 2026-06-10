import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../lib/api'
import type { Subject, QuizQuestion } from '../lib/types'
import { useQuiz } from '../hooks/useQuiz'
import { useSwipe } from '../hooks/useSwipe'
import QuizCard from '../components/QuizCard'
import ProgressBar from '../components/ProgressBar'

export default function QuizPage() {
  const { subjectId } = useParams<{ subjectId: string }>()
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [years, setYears] = useState<string[]>([])
  const [selectedSubject, setSelectedSubject] = useState<number | null>(
    subjectId ? Number(subjectId) : null
  )
  const [selectedYear, setSelectedYear] = useState<string>('all')
  const [shuffle, setShuffle] = useState(false)
  const [wrongOnly, setWrongOnly] = useState(false)
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [loading, setLoading] = useState(false)
  const [started, setStarted] = useState(false)

  const quiz = useQuiz(questions)
  const swipe = useSwipe({
    onLeft: quiz.next,
    onRight: quiz.prev,
  })

  useEffect(() => {
    api.subjects.list().then(setSubjects)
  }, [])

  useEffect(() => {
    if (selectedSubject == null) { setYears([]); return }
    api.subjects.years(selectedSubject).then(setYears)
  }, [selectedSubject])

  const load = async () => {
    setLoading(true)
    try {
      const qs = await api.quizzes.list({
        subject_id: selectedSubject ?? undefined,
        year: selectedYear === 'all' ? undefined : selectedYear,
        shuffle,
        wrong_only: wrongOnly,
      })
      setQuestions(qs)
      quiz.reset(qs)
      setStarted(true)
    } finally {
      setLoading(false)
    }
  }

  if (!started) {
    return (
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold mb-6">퀴즈 설정</h1>
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">과목</label>
            <select
              value={selectedSubject ?? ''}
              onChange={e => setSelectedSubject(e.target.value ? Number(e.target.value) : null)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm"
            >
              <option value="">전체 과목</option>
              {subjects.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          {years.length > 0 && (
            <div>
              <label className="block text-sm font-medium mb-1">연도</label>
              <select
                value={selectedYear}
                onChange={e => setSelectedYear(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm"
              >
                <option value="all">전체 연도</option>
                {years.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={shuffle}
                onChange={e => setShuffle(e.target.checked)}
                className="rounded"
              />
              셔플
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={wrongOnly}
                onChange={e => setWrongOnly(e.target.checked)}
                className="rounded"
              />
              오답만
            </label>
          </div>

          <button
            onClick={load}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium transition-colors"
          >
            {loading ? '불러오는 중...' : '시작하기'}
          </button>
        </div>
      </div>
    )
  }

  const { state, current, correctCount } = quiz

  if (!current) {
    return (
      <div className="max-w-md mx-auto text-center py-16">
        <p className="text-4xl mb-4">🎉</p>
        <h2 className="text-2xl font-bold mb-2">완료!</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-2">
          {state.questions.length}문제 중 {correctCount}문제 정답
        </p>
        <p className="text-3xl font-bold text-blue-600 mb-8">
          {state.questions.length > 0
            ? Math.round((correctCount / state.questions.length) * 100)
            : 0}%
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => { setStarted(false); setQuestions([]) }}
            className="px-6 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            다시 설정
          </button>
          <button
            onClick={() => quiz.reset()}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors"
          >
            다시 풀기
          </button>
        </div>
      </div>
    )
  }

  const progress = state.index + 1
  const total = state.questions.length

  return (
    <div className="max-w-2xl mx-auto" {...swipe}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-gray-500 dark:text-gray-400">{progress} / {total}</span>
        <span className="text-sm text-green-600 font-medium">정답 {correctCount}</span>
        <button
          onClick={() => { setStarted(false); setQuestions([]) }}
          className="text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
        >
          설정으로
        </button>
      </div>

      <ProgressBar value={progress} max={total} className="mb-4" />

      <QuizCard
        question={current}
        userAnswer={state.userAnswer}
        answered={state.answered}
        flipped={state.flipped}
        onAnswer={quiz.answer}
        onFlip={quiz.flip}
      />

      <div className="flex gap-3 mt-4">
        <button
          onClick={quiz.prev}
          disabled={state.index === 0}
          className="flex-1 py-3 rounded-xl border border-gray-300 dark:border-gray-600 font-medium disabled:opacity-30 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          ← 이전
        </button>
        <button
          onClick={quiz.next}
          disabled={state.index >= total - 1}
          className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-30 text-white font-medium transition-colors"
        >
          다음 →
        </button>
      </div>

      <p className="text-center text-xs text-gray-400 dark:text-gray-600 mt-3">
        스와이프로 넘기기
      </p>
    </div>
  )
}
