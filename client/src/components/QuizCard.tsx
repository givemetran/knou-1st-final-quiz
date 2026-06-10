import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import type { QuizQuestion } from '../lib/types'

const CIRCLE_NUM = ['①', '②', '③', '④', '⑤']

const REMARK_PLUGINS = [remarkGfm, remarkMath]
const REHYPE_PLUGINS = [rehypeKatex]

interface Props {
  question: QuizQuestion
  userAnswer: number | null
  answered: boolean
  onAnswer: (choice: number) => void
  onFlip: () => void
  flipped: boolean
}

// 수식($...$, $$...$$)과 GFM을 지원하는 인라인/블록 렌더러
function MathText({ text, className }: { text: string; className?: string }) {
  return (
    <div className={className}>
      <ReactMarkdown
        remarkPlugins={REMARK_PLUGINS}
        rehypePlugins={REHYPE_PLUGINS}
        components={{
          // 단락 태그 제거해서 inline 느낌 유지
          p: ({ children }) => <span className="block">{children}</span>,
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  )
}

function QuizImage({ question }: { question: QuizQuestion }) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const src = `/images/${question.subject_id}_${question.year}_Q${question.question_no}.jpg`

  if (failed) {
    return (
      <div className="my-3 p-4 rounded-xl border-2 border-dashed border-amber-300 dark:border-amber-600 bg-amber-50 dark:bg-amber-900/20 text-center">
        <p className="text-amber-600 dark:text-amber-400 text-sm font-medium">📷 이미지 준비 중</p>
        <p className="text-xs text-gray-400 mt-1">{src}</p>
      </div>
    )
  }

  return (
    <>
      {!loaded && (
        <div className="my-3 p-4 rounded-xl border-2 border-dashed border-amber-300 dark:border-amber-600 bg-amber-50 dark:bg-amber-900/20 text-center">
          <p className="text-amber-600 dark:text-amber-400 text-sm font-medium">📷 이미지 준비 중</p>
        </div>
      )}
      <img
        src={src}
        alt="문제 그림"
        className={`my-3 rounded-xl max-w-full ${loaded ? 'block' : 'hidden'}`}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
      />
    </>
  )
}

export default function QuizCard({ question, userAnswer, answered, onAnswer, onFlip, flipped }: Props) {
  const choices = [
    question.choice1,
    question.choice2,
    question.choice3,
    question.choice4,
    question.choice5,
  ].filter(Boolean) as string[]

  const hasChoices = choices.length > 0

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
      <div className="p-6">
        <MathText
          text={question.question}
          className="text-base font-medium leading-relaxed mb-4 prose prose-sm max-w-none dark:prose-invert"
        />

        {question.has_image === 1 && (
          <QuizImage question={question} />
        )}

        {hasChoices && !answered && (
          <div className="space-y-2 mt-4">
            {choices.map((c, i) => (
              <button
                key={i}
                onClick={() => onAnswer(i + 1)}
                className="w-full text-left px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:border-blue-400 transition-colors text-sm"
              >
                <span className="mr-2 text-blue-600 dark:text-blue-400">{CIRCLE_NUM[i]}</span>
                <MathText text={c} className="inline-block align-middle" />
              </button>
            ))}
          </div>
        )}

        {hasChoices && answered && (
          <div className="space-y-2 mt-4">
            {choices.map((c, i) => {
              const choiceNum = i + 1
              const isCorrect = choiceNum === question.answer
              const isSelected = choiceNum === userAnswer
              let cls = 'border-gray-200 dark:border-gray-600'
              if (isCorrect) cls = 'border-green-500 bg-green-50 dark:bg-green-900/30'
              else if (isSelected) cls = 'border-red-400 bg-red-50 dark:bg-red-900/30'
              return (
                <div
                  key={i}
                  className={`w-full text-left px-4 py-2.5 rounded-xl border ${cls} text-sm flex items-start`}
                >
                  <span className={`mr-2 shrink-0 ${isCorrect ? 'text-green-600' : isSelected ? 'text-red-500' : 'text-gray-400'}`}>
                    {CIRCLE_NUM[i]}
                  </span>
                  <MathText text={c} className="flex-1 prose prose-sm max-w-none dark:prose-invert" />
                  {isCorrect && <span className="ml-2 shrink-0 text-green-600 font-bold">✓ 정답</span>}
                  {isSelected && !isCorrect && <span className="ml-2 shrink-0 text-red-500">✗</span>}
                </div>
              )
            })}
          </div>
        )}

        {!hasChoices && (
          <button
            onClick={onFlip}
            className="w-full mt-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors"
          >
            {flipped ? '문제 보기' : '정답 보기'}
          </button>
        )}
      </div>

      {(flipped || (!hasChoices && flipped)) && question.explanation && (
        <div className="border-t border-gray-100 dark:border-gray-700 p-6 bg-gray-50 dark:bg-gray-900/50">
          <p className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">해설</p>
          <div className="prose prose-sm max-w-none dark:prose-invert
            prose-p:text-gray-700 dark:prose-p:text-gray-300
            prose-code:bg-gray-100 dark:prose-code:bg-gray-800 prose-code:rounded prose-code:px-1 prose-code:text-sm
            prose-pre:bg-gray-100 dark:prose-pre:bg-gray-800
            prose-table:text-sm prose-th:bg-gray-100 dark:prose-th:bg-gray-700
            prose-headings:text-gray-800 dark:prose-headings:text-gray-200">
            <ReactMarkdown remarkPlugins={REMARK_PLUGINS} rehypePlugins={REHYPE_PLUGINS}>
              {question.explanation}
            </ReactMarkdown>
          </div>
        </div>
      )}

      {answered && !question.explanation && question.answer && (
        <div className="border-t border-gray-100 dark:border-gray-700 px-6 py-3 bg-gray-50 dark:bg-gray-900/50">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            정답: <span className="font-bold text-green-600">{CIRCLE_NUM[(question.answer ?? 1) - 1]}</span>
            {' '}
            {userAnswer === question.answer
              ? <span className="text-green-600 font-medium">정답!</span>
              : <span className="text-red-500 font-medium">오답</span>
            }
          </p>
        </div>
      )}
    </div>
  )
}
