import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AppState, ChatMsg, FeedbackItem, JournalEntry, Product, Profile, Slot, SkipReason } from './types'
import { buildDemo } from './lib/logic'
import { uid } from './lib/dates'

const KEY = 'routineiq.v1'

const emptyProfile: Profile = {
  name: '', focus: '', frequency: '', difficulty: '', difficultyOther: '', improve: '',
  morningTime: '08:00', eveningTime: '21:30', onboarded: false,
}
const initial: AppState = { profile: emptyProfile, products: [], logs: [], journal: [], feedback: [], chat: [], demo: false }

const load = (): AppState => {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return initial
    const p = JSON.parse(raw) as Partial<AppState>
    return { ...initial, ...p, profile: { ...emptyProfile, ...(p.profile ?? {}) } }
  } catch {
    return initial
  }
}

interface Ctx {
  state: AppState
  saveError: boolean
  setProfile: (p: Partial<Profile>) => void
  addProduct: (p: Omit<Product, 'id'>) => void
  updateProduct: (id: string, p: Partial<Product>) => void
  removeProduct: (id: string) => void
  logTask: (date: string, productId: string, slot: Slot, status: 'done' | 'skipped', reason?: SkipReason, note?: string) => void
  clearLog: (date: string, productId: string, slot: Slot) => void
  addJournal: (e: Omit<JournalEntry, 'id'>) => void
  removeJournal: (id: string) => void
  addFeedback: (f: Omit<FeedbackItem, 'id'>) => void
  pushChat: (m: ChatMsg[]) => void
  clearChat: () => void
  loadDemo: () => void
  resetAll: () => void
}

const C = createContext<Ctx | null>(null)
export const useApp = () => {
  const c = useContext(C)
  if (!c) throw new Error('useApp outside provider')
  return c
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(load)
  const [saveError, setSaveError] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
      setSaveError(false)
    } catch {
      setSaveError(true)
    }
  }, [state])

  const set = useCallback((fn: (s: AppState) => AppState) => setState(fn), [])

  const value = useMemo<Ctx>(
    () => ({
      state,
      saveError,
      setProfile: (p) => set((s) => ({ ...s, profile: { ...s.profile, ...p } })),
      addProduct: (p) => set((s) => ({ ...s, products: [...s.products, { ...p, id: uid() }] })),
      updateProduct: (id, p) => set((s) => ({ ...s, products: s.products.map((x) => (x.id === id ? { ...x, ...p } : x)) })),
      removeProduct: (id) => set((s) => ({ ...s, products: s.products.filter((x) => x.id !== id), logs: s.logs.filter((l) => l.productId !== id) })),
      logTask: (date, productId, slot, status, reason, note) =>
        set((s) => {
          const rest = s.logs.filter((l) => !(l.date === date && l.productId === productId && l.slot === slot))
          return { ...s, logs: [...rest, { id: uid(), date, productId, slot, status, reason, note }] }
        }),
      clearLog: (date, productId, slot) =>
        set((s) => ({ ...s, logs: s.logs.filter((l) => !(l.date === date && l.productId === productId && l.slot === slot)) })),
      addJournal: (e) => set((s) => ({ ...s, journal: [...s.journal, { ...e, id: uid() }] })),
      removeJournal: (id) => set((s) => ({ ...s, journal: s.journal.filter((j) => j.id !== id) })),
      addFeedback: (f) => set((s) => ({ ...s, feedback: [...s.feedback, { ...f, id: uid() }] })),
      pushChat: (m) => set((s) => ({ ...s, chat: [...s.chat, ...m].slice(-60) })),
      clearChat: () => set((s) => ({ ...s, chat: [] })),
      loadDemo: () => set((s) => ({ ...s, ...(buildDemo() as AppState), chat: s.chat })),
      resetAll: () => {
        localStorage.removeItem(KEY)
        setState(initial)
      },
    }),
    [state, saveError, set],
  )
  return <C.Provider value={value}>{children}</C.Provider>
}
