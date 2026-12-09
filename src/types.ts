export type Category = 'Haircare' | 'Skincare' | 'Grooming' | 'Supplement'
export type Slot = 'morning' | 'evening'
export type Focus = 'Haircare' | 'Skincare' | 'Grooming' | 'Multiple'

export const CATEGORIES: Category[] = ['Haircare', 'Skincare', 'Grooming', 'Supplement']
export const SKIP_REASONS = [
  'Forgot',
  'Ran out of product',
  'Travelling',
  'Busy schedule',
  'Experienced discomfort',
  'Unsure how to use it',
  'Other',
] as const
export type SkipReason = (typeof SKIP_REASONS)[number]

export const DIFFICULTIES = [
  'Forgetting to use products',
  'Not understanding the correct usage',
  'Managing multiple products',
  'Not knowing whether products are working',
  'Not knowing how long to continue',
  'Other',
] as const

export interface Profile {
  name: string
  focus: Focus | ''
  frequency: string
  difficulty: string
  difficultyOther: string
  improve: string
  morningTime: string
  eveningTime: string
  onboarded: boolean
}

export interface Product {
  id: string
  name: string
  category: Category
  slots: Slot[]
  days: number[] // 0 = Sunday
  /** Entered by the user from their own packaging. Never brand-provided in this demo. */
  instructions: string
  reminder: boolean
}

export interface RoutineLog {
  id: string
  date: string // YYYY-MM-DD
  productId: string
  slot: Slot
  status: 'done' | 'skipped'
  reason?: SkipReason
  note?: string
}

export interface JournalEntry {
  id: string
  date: string
  category: Category
  ratingA: number
  ratingB: number
  note: string
  photo?: string
}

export interface FeedbackItem {
  id: string
  date: string
  productId: string
  satisfaction: number
  ease: number
  difficulties: string[]
  concern: string
  suggestion: string
}

export interface ChatMsg {
  id: string
  from: 'user' | 'bot'
  text: string
}

export interface AppState {
  profile: Profile
  products: Product[]
  logs: RoutineLog[]
  journal: JournalEntry[]
  feedback: FeedbackItem[]
  chat: ChatMsg[]
  demo: boolean
}
