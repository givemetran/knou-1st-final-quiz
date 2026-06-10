import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../lib/api'
import type { Subject, Summary } from '../lib/types'
import SummaryViewer from '../components/SummaryViewer'
import Sidebar from '../components/Sidebar'
import DrawerSidebar from '../components/DrawerSidebar'

export default function SummaryPage() {
  const { subjectId } = useParams<{ subjectId: string }>()
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [summaries, setSummaries] = useState<Summary[]>([])
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | null>(
    subjectId ? Number(subjectId) : null
  )
  const [selectedSummary, setSelectedSummary] = useState<Summary | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.subjects.list().then(setSubjects)
    api.summaries.list().then(setSummaries)
  }, [])

  useEffect(() => {
    if (!selectedSubjectId) return
    const first = summaries.find(s => s.subject_id === selectedSubjectId)
    if (first && (!selectedSummary || selectedSummary.subject_id !== selectedSubjectId)) {
      loadSummary(first.id)
    }
  }, [selectedSubjectId, summaries])

  const loadSummary = async (id: number) => {
    setLoading(true)
    try {
      const s = await api.summaries.get(id)
      setSelectedSummary(s)
      setSelectedSubjectId(s.subject_id)
    } finally {
      setLoading(false)
    }
  }

  const filteredSummaries = selectedSubjectId != null
    ? summaries.filter(s => s.subject_id === selectedSubjectId)
    : summaries

  return (
    <div className="flex gap-6">
      <aside className="hidden lg:block w-56 shrink-0 sticky top-20 self-start max-h-[calc(100vh-5rem)] overflow-y-auto">
        <Sidebar
          subjects={subjects}
          summaries={summaries}
          selectedSubjectId={selectedSubjectId}
          selectedSummaryId={selectedSummary?.id ?? null}
          onSubjectSelect={id => {
            setSelectedSubjectId(id)
            setSelectedSummary(null)
          }}
          onSummarySelect={loadSummary}
        />
      </aside>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-4 lg:hidden">
          <button
            onClick={() => setDrawerOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            ☰ 목차
          </button>
          {selectedSummary && (
            <span className="text-sm text-gray-500 dark:text-gray-400 truncate">
              {selectedSummary.title}
            </span>
          )}
        </div>

        {loading && (
          <div className="flex items-center justify-center h-64 text-gray-400">
            불러오는 중...
          </div>
        )}

        {!loading && !selectedSummary && (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <p className="text-4xl mb-3">📖</p>
            <p className="text-lg font-medium mb-1">과목을 선택하세요</p>
            <p className="text-sm">왼쪽 목차에서 파트를 선택하면 요약을 볼 수 있어요</p>
          </div>
        )}

        {!loading && selectedSummary?.content && (
          <>
            <SummaryViewer content={selectedSummary.content} title={selectedSummary.title} />
            {filteredSummaries.length > 1 && (
              <div className="flex gap-3 mt-8 pt-4 border-t border-gray-200 dark:border-gray-700">
                {(() => {
                  const idx = filteredSummaries.findIndex(s => s.id === selectedSummary.id)
                  const prev = filteredSummaries[idx - 1]
                  const next = filteredSummaries[idx + 1]
                  return (
                    <>
                      {prev ? (
                        <button
                          onClick={() => loadSummary(prev.id)}
                          className="flex-1 py-2.5 px-4 rounded-xl border border-gray-300 dark:border-gray-600 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left"
                        >
                          ← {prev.title}
                        </button>
                      ) : <div className="flex-1" />}
                      {next ? (
                        <button
                          onClick={() => loadSummary(next.id)}
                          className="flex-1 py-2.5 px-4 rounded-xl border border-gray-300 dark:border-gray-600 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-right"
                        >
                          {next.title} →
                        </button>
                      ) : <div className="flex-1" />}
                    </>
                  )
                })()}
              </div>
            )}
          </>
        )}
      </div>

      <DrawerSidebar
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        subjects={subjects}
        summaries={summaries}
        selectedSubjectId={selectedSubjectId}
        selectedSummaryId={selectedSummary?.id ?? null}
        onSubjectSelect={id => {
          setSelectedSubjectId(id)
          setSelectedSummary(null)
        }}
        onSummarySelect={loadSummary}
      />
    </div>
  )
}
