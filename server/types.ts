export interface Subject {
  id: number
  name: string
}

export interface Summary {
  id: number
  subject_id: number
  file_path: string
  title: string
  content: string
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

export interface QuizAttempt {
  id: number
  question_id: number
  is_correct: number
  attempted_at: string
}

// 파서 출력 타입
export interface ParsedQuestion {
  question_no: number
  question: string
  choices: Array<string | null>   // index 0=choice1 ... 4=choice5
  answer: number | null           // 1-5
  explanation: string | null
  has_image: number
}
