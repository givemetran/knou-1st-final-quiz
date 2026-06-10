import type { Summary, Subject } from '../lib/types'

interface Props {
  subjects: Subject[]
  summaries: Summary[]
  selectedSubjectId: number | null
  selectedSummaryId: number | null
  onSubjectSelect: (id: number) => void
  onSummarySelect: (id: number) => void
}

export default function Sidebar({
  subjects, summaries, selectedSubjectId, selectedSummaryId,
  onSubjectSelect, onSummarySelect,
}: Props) {
  const visibleSummaries = selectedSubjectId != null
    ? summaries.filter(s => s.subject_id === selectedSubjectId)
    : summaries

  return (
    <div className="flex flex-col gap-1 overflow-y-auto">
      <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide px-2 mb-1">
        과목
      </p>
      {subjects.map(s => (
        <button
          key={s.id}
          onClick={() => onSubjectSelect(s.id)}
          className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            selectedSubjectId === s.id
              ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300'
              : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
          }`}
        >
          {s.name}
        </button>
      ))}

      {visibleSummaries.length > 0 && (
        <>
          <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide px-2 mt-3 mb-1">
            목차
          </p>
          {visibleSummaries.map(s => (
            <button
              key={s.id}
              onClick={() => onSummarySelect(s.id)}
              className={`text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                selectedSummaryId === s.id
                  ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-medium'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400'
              }`}
            >
              {s.title}
            </button>
          ))}
        </>
      )}
    </div>
  )
}
