import { useState, useCallback } from 'react'
import type { QuizQuestion } from '../lib/types'
import { api } from '../lib/api'

export interface QuizState {
  questions: QuizQuestion[]
  index: number
  flipped: boolean
  userAnswer: number | null
  answered: boolean
  results: Record<number, boolean>
}

export function useQuiz(questions: QuizQuestion[]) {
  const [state, setState] = useState<QuizState>({
    questions,
    index: 0,
    flipped: false,
    userAnswer: null,
    answered: false,
    results: {},
  })

  const current = state.questions[state.index] ?? null

  const flip = useCallback(() => {
    setState(s => ({ ...s, flipped: !s.flipped }))
  }, [])

  const answer = useCallback((choice: number) => {
    if (state.answered || !current) return
    const isCorrect = choice === current.answer
    setState(s => ({
      ...s,
      userAnswer: choice,
      answered: true,
      flipped: true,
      results: { ...s.results, [current.id]: isCorrect },
    }))
    api.quizzes.recordAttempt(current.id, isCorrect).catch(() => {})
  }, [state.answered, current])

  const next = useCallback(() => {
    setState(s => {
      if (s.index >= s.questions.length - 1) return s
      return { ...s, index: s.index + 1, flipped: false, userAnswer: null, answered: false }
    })
  }, [])

  const prev = useCallback(() => {
    setState(s => {
      if (s.index <= 0) return s
      return { ...s, index: s.index - 1, flipped: false, userAnswer: null, answered: false }
    })
  }, [])

  const reset = useCallback((newQuestions?: QuizQuestion[]) => {
    setState({
      questions: newQuestions ?? questions,
      index: 0,
      flipped: false,
      userAnswer: null,
      answered: false,
      results: {},
    })
  }, [questions])

  const correctCount = Object.values(state.results).filter(Boolean).length

  return { state, current, flip, answer, next, prev, reset, correctCount }
}
