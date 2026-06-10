import { useEffect } from 'react'
import type { Summary, Subject } from '../lib/types'
import Sidebar from './Sidebar'

interface Props {
  open: boolean
  onClose: () => void
  subjects: Subject[]
  summaries: Summary[]
  selectedSubjectId: number | null
  selectedSummaryId: number | null
  onSubjectSelect: (id: number) => void
  onSummarySelect: (id: number) => void
}

export default function DrawerSidebar({ open, onClose, ...sidebarProps }: Props) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-72 bg-white dark:bg-gray-800 shadow-2xl transform transition-transform duration-300 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
          <span className="font-semibold">목차</span>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            ✕
          </button>
        </div>
        <div className="p-3 overflow-y-auto h-[calc(100%-56px)]">
          <Sidebar {...sidebarProps} onSubjectSelect={(id) => { sidebarProps.onSubjectSelect(id); onClose() }} onSummarySelect={(id) => { sidebarProps.onSummarySelect(id); onClose() }} />
        </div>
      </aside>
    </>
  )
}
