export interface Subject {
  id: number
  name: string
}

export interface Summary {
  id: number
  subject_id: number
  file_path: string
  title: string
  content?: string
  section_order: number
}

export interface QuizQuestion {
  id: number
  subject_id: number
  year: string
  question_no: number
  question: string
  choice1: string | null
  choice2: string | null
  choice3: string | null
  choice4: string | null
  choice5: string | null
  answer: number | null
  explanation: string | null
  has_image: number
}

export interface SubjectStats {
  subject_id: number
  subject_name: string
  total_questions: number
  attempted: number
  correct: number
  accuracy: number
}

export interface SearchResult {
  quizzes: Array<QuizQuestion & { subject_name: string }>
  summaries: Array<Summary & { subject_name: string }>
}
