import type { AppState, Product, RoutineLog, Slot, SkipReason } from '../types'
import { addDays, dowOf, lastNDays, today } from './dates'

export interface Task {
  key: string
  product: Product
  slot: Slot
}

export const tasksFor = (products: Product[], date: string): Task[] => {
  const dow = dowOf(date)
  const out: Task[] = []
  for (const p of products) {
    if (!p.days.includes(dow)) continue
    for (const s of p.slots) out.push({ key: `${p.id}:${s}`, product: p, slot: s })
  }
  return out
}

export const findLog = (logs: RoutineLog[], date: string, productId: string, slot: Slot) =>
  logs.find((l) => l.date === date && l.productId === productId && l.slot === slot)

export const dayStats = (state: Pick<AppState, 'products' | 'logs'>, date: string) => {
  const tasks = tasksFor(state.products, date)
  let done = 0
  let skipped = 0
  for (const t of tasks) {
    const l = findLog(state.logs, date, t.product.id, t.slot)
    if (l?.status === 'done') done++
    else if (l?.status === 'skipped') skipped++
  }
  return { total: tasks.length, done, skipped, pending: tasks.length - done - skipped }
}

/** Consecutive days with every scheduled step completed. Today counts only once it is fully done. */
export const streak = (state: Pick<AppState, 'products' | 'logs'>) => {
  let n = 0
  let d = today()
  const t = dayStats(state, d)
  if (!(t.total > 0 && t.done === t.total)) d = addDays(d, -1)
  for (let i = 0; i < 365; i++) {
    const s = dayStats(state, d)
    if (s.total === 0) {
      d = addDays(d, -1)
      continue
    }
    if (s.done === s.total) {
      n++
      d = addDays(d, -1)
    } else break
  }
  return n
}

export const weekSeries = (state: Pick<AppState, 'products' | 'logs'>, n = 7) =>
  lastNDays(n).map((date) => {
    const s = dayStats(state, date)
    return { date, ...s, pct: s.total ? Math.round((s.done / s.total) * 100) : 0 }
  })

export const adherence = (state: Pick<AppState, 'products' | 'logs'>, n = 7) => {
  let done = 0
  let total = 0
  for (const d of lastNDays(n)) {
    const s = dayStats(state, d)
    // count only days up to today; future is excluded by construction
    done += s.done
    total += s.total
  }
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 }
}

export const skipBreakdown = (logs: RoutineLog[]) => {
  const reasons: Record<string, number> = {}
  const slots: Record<Slot, number> = { morning: 0, evening: 0 }
  const products: Record<string, number> = {}
  for (const l of logs) {
    if (l.status !== 'skipped') continue
    reasons[l.reason ?? 'Other'] = (reasons[l.reason ?? 'Other'] ?? 0) + 1
    slots[l.slot]++
    products[l.productId] = (products[l.productId] ?? 0) + 1
  }
  return { reasons, slots, products }
}

export interface Suggestion {
  id: string
  title: string
  body: string
}

/**
 * Transparent, rule-based suggestions from the user's own skip reasons.
 * Suggestions never change product instructions; the user decides what to do.
 */
export const suggestionsFrom = (state: AppState): Suggestion[] => {
  const recent = state.logs.filter((l) => l.date >= addDays(today(), -13))
  const sb = skipBreakdown(recent)
  const out: Suggestion[] = []
  const count = (slot: Slot, reason: SkipReason) =>
    recent.filter((l) => l.status === 'skipped' && l.slot === slot && l.reason === reason).length

  if (count('evening', 'Busy schedule') >= 3)
    out.push({
      id: 'evening-busy',
      title: 'Evenings are getting squeezed',
      body: 'You skipped your evening routine 3 or more times because of a busy schedule in the last 2 weeks. Consider whether a shorter evening routine, or a different reminder time, would fit your day. Your product instructions stay as printed on the pack.',
    })
  if (count('morning', 'Busy schedule') >= 3)
    out.push({
      id: 'morning-busy',
      title: 'Mornings are tight',
      body: 'Morning steps were skipped 3 or more times because of a busy schedule. A reminder earlier in the morning, or fewer steps in the morning slot, may help.',
    })
  if ((sb.reasons['Forgot'] ?? 0) >= 3)
    out.push({
      id: 'forgot',
      title: 'Forgetting is your most common pattern',
      body: 'Forgot appears 3 or more times. Try attaching reminders to an existing habit, such as brushing teeth, and turn on in-app reminders for the products you miss most.',
    })
  if ((sb.reasons['Ran out of product'] ?? 0) >= 2)
    out.push({
      id: 'ran-out',
      title: 'Running out of product',
      body: 'You logged running out twice or more. Note when a pack was opened in your journal so you can plan a reorder before it finishes.',
    })
  if ((sb.reasons['Unsure how to use it'] ?? 0) >= 2)
    out.push({
      id: 'unsure',
      title: 'Usage instructions need a second look',
      body: 'You were unsure how to use a product more than once. Re-check the instructions on your pack, and use the feedback form to tell the brand support team exactly what was unclear.',
    })
  if ((sb.reasons['Experienced discomfort'] ?? 0) >= 1)
    out.push({
      id: 'discomfort',
      title: 'Discomfort was logged',
      body: 'If you notice irritation, burning, swelling or anything unusual, stop using the product and speak to a doctor or the brand support team. RoutineIQ cannot assess symptoms.',
    })
  if (state.products.length >= 4 && adherence(state, 7).pct < 60)
    out.push({
      id: 'many-products',
      title: 'A lot of steps at once',
      body: 'You have several products and a lower completion rate this week. Try grouping them into a morning and an evening block so each block feels like one habit.',
    })
  return out
}

/* ------------------------------ demo data ------------------------------ */

let seed = 7
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}

export const buildDemo = (): Partial<AppState> => {
  seed = 7
  const products: Product[] = [
    { id: 'demo-shampoo', name: 'Anti-hair-fall shampoo (demo)', category: 'Haircare', slots: ['evening'], days: [1, 3, 5, 6], instructions: 'Demo text: use as directed on your pack.', reminder: true },
    { id: 'demo-serum', name: 'Hair serum (demo)', category: 'Haircare', slots: ['evening'], days: [0, 1, 2, 3, 4, 5, 6], instructions: 'Demo text: use as directed on your pack.', reminder: true },
    { id: 'demo-face', name: 'Face wash (demo)', category: 'Skincare', slots: ['morning', 'evening'], days: [0, 1, 2, 3, 4, 5, 6], instructions: 'Demo text: use as directed on your pack.', reminder: true },
    { id: 'demo-supp', name: 'Daily supplement (demo)', category: 'Supplement', slots: ['morning'], days: [0, 1, 2, 3, 4, 5, 6], instructions: 'Demo text: follow the label on your pack.', reminder: true },
  ]
  const logs: RoutineLog[] = []
  const days = lastNDays(14)
  days.slice(0, -1).forEach((date, di) => {
    for (const t of tasksFor(products, date)) {
      const base = t.slot === 'evening' ? 0.62 : 0.8
      const trend = di / 40
      if (rnd() < base + trend) logs.push({ id: `${date}-${t.key}`, date, productId: t.product.id, slot: t.slot, status: 'done' })
      else {
        const r = rnd()
        const reason: SkipReason =
          t.slot === 'evening' ? (r < 0.5 ? 'Busy schedule' : r < 0.75 ? 'Forgot' : 'Travelling') : r < 0.5 ? 'Forgot' : r < 0.8 ? 'Busy schedule' : 'Ran out of product'
        logs.push({ id: `${date}-${t.key}`, date, productId: t.product.id, slot: t.slot, status: 'skipped', reason })
      }
    }
  })
  const journal = [
    { id: 'dj1', date: days[1], category: 'Haircare' as const, ratingA: 3, ratingB: 3, note: 'Demo entry: scalp feels about the same. Taking notes weekly.' },
    { id: 'dj2', date: days[7], category: 'Haircare' as const, ratingA: 3, ratingB: 4, note: 'Demo entry: hair feels a little softer after washing.' },
    { id: 'dj3', date: days[12], category: 'Skincare' as const, ratingA: 4, ratingB: 4, note: 'Demo entry: face wash is easy to fit in the morning.' },
  ]
  const feedback = [
    { id: 'df1', date: days[10], productId: 'demo-serum', satisfaction: 4, ease: 3, difficulties: ['Not sure how long to continue'], concern: '', suggestion: 'Demo entry: a simple way to see how many weeks I have been using it.' },
  ]
  return {
    profile: { name: 'Demo user', focus: 'Multiple', frequency: 'A few times a week', difficulty: 'Forgetting to use products', difficultyOther: '', improve: 'Be more consistent in the evenings', morningTime: '08:00', eveningTime: '21:30', onboarded: true },
    products,
    logs,
    journal,
    feedback,
    demo: true,
  }
}
