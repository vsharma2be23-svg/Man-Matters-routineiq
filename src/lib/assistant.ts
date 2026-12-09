import type { AppState } from '../types'
import { adherence, dayStats, skipBreakdown, streak, suggestionsFrom } from './logic'
import { today } from './dates'

/**
 * "Ask RoutineIQ" is a RULE-BASED assistant. No AI model or external API is connected.
 * It matches keywords to prepared answers and fills them with the user's saved data.
 */

const SAFETY = [
  'irritat', 'rash', 'burn', 'itch', 'allerg', 'swell', 'swollen', 'bleed', 'pain', 'reaction', 'side effect',
  'side-effect', 'dizzy', 'nausea', 'sore', 'blister', 'peeling', 'infection', 'prescri', 'dose', 'dosage',
  'medicine', 'medication', 'diagnos', 'disease', 'condition', 'pregnan', 'overdose',
]

export const STARTERS = [
  'How should I organize my products?',
  'I missed my routine yesterday. What should I do?',
  'How can I make my routine easier?',
  'How do I track whether my experience is improving?',
  'I am using multiple products. How can I organize them?',
  'How am I doing this week?',
]

const has = (q: string, ...w: string[]) => w.some((x) => q.includes(x))

export function answer(raw: string, s: AppState): string {
  const q = raw.toLowerCase()
  const names = s.products.map((p) => p.name)
  const hasRoutine = s.products.length > 0

  if (SAFETY.some((w) => q.includes(w)))
    return 'This sounds like something a qualified professional should look at. I can not assess symptoms, diagnose anything, or advise on doses or prescription treatment.\n\nIf you have irritation, burning, swelling, a rash, or anything unusual, stop using the product and talk to a doctor or dermatologist, or contact the brand support team. I can help with the organisation side of your routine once you are comfortable.'

  if (has(q, 'how am i doing', 'this week', 'progress', 'summary', 'how is my routine')) {
    if (!hasRoutine) return 'You have not added any products yet. Add one in Routine builder and I can summarise your week.'
    const a = adherence(s, 7)
    const t = dayStats(s, today())
    const sb = skipBreakdown(s.logs.filter((l) => l.date >= today().slice(0, 8) + '00'))
    const top = Object.entries(sb.reasons).sort((x, y) => y[1] - x[1])[0]
    return `Last 7 days: ${a.done} of ${a.total} scheduled steps completed (${a.pct}%). Current streak: ${streak(s)} day(s). Today: ${t.done}/${t.total} done.${top ? ` Your most logged skip reason overall is "${top[0]}".` : ''}\n\nThis is only your own logged activity, not a measure of how well any product works.`
  }

  if (has(q, 'missed', 'forgot', 'skipped', 'yesterday', 'miss ')) {
    return 'Missing a day is common, and it is better to restart than to catch up.\n\n1. Do not double up or change how much you use. Follow the instructions on your pack.\n2. Log the skip with a reason in the Tracker so patterns show up later.\n3. If you often miss the same slot, move that reminder time in Routine builder.\n\nIf the pack says what to do after a missed use, follow that. If it does not, the brand support team can tell you.'
  }

  if (has(q, 'multiple', 'many products', 'several products', 'organize', 'organise', 'order', 'arrange')) {
    if (!hasRoutine) return 'Add your products in the Routine builder first. Then I can help you group them into a morning block and an evening block.'
    const morning = s.products.filter((p) => p.slots.includes('morning')).map((p) => p.name)
    const evening = s.products.filter((p) => p.slots.includes('evening')).map((p) => p.name)
    return `Here is how your saved routine is currently grouped:\n\nMorning: ${morning.join(', ') || 'nothing yet'}\nEvening: ${evening.join(', ') || 'nothing yet'}\n\nA simple way to organise: keep one block per time of day, put the order the pack suggests first, and keep products you use only on some days on fixed weekdays. I do not know the correct order for specific products, so check your packaging for any order or spacing instructions.`
  }

  if (has(q, 'easier', 'simplify', 'simple', 'too much', 'overwhelm', 'hard to')) {
    const sug = suggestionsFrom(s)
    return `A few ways to lower the effort:\n\n1. Group steps into one morning and one evening block.\n2. Put your reminder right after an existing habit.\n3. Keep products where you will see them.\n${sug.length ? `\nFrom your own log: ${sug[0].title}. ${sug[0].body}` : '\nLog a few days in the Tracker and I can point out patterns in what you skip.'}`
  }

  if (has(q, 'track', 'improv', 'working', 'work?', 'result', 'how long', 'when will', 'see change', 'noticeable')) {
    return 'I can not tell you whether a product is working or when results will appear, because that depends on the person and the product. What I can do is help you keep honest records:\n\n1. Log whether you actually used the product each day (the Tracker).\n2. Add a Progress journal entry every week or two, at the same time of day and in similar light if you use photos.\n3. Rate what you notice (for example appearance or feel) and add a short note in your own words.\n\nPhoto comparisons show how things look to you. They are not proof of a clinical effect. For how long to continue, check your pack or ask the brand support team or a doctor.'
  }

  if (has(q, 'remind', 'notification', 'time')) {
    return `Your reminder times are ${s.profile.morningTime} (morning) and ${s.profile.eveningTime} (evening). You can change them in Routine builder. Reminders appear inside the app while it is open, and you can allow browser notifications on the dashboard (these also only work while the app is open in a tab).`
  }

  if (has(q, 'streak')) return `Your current streak is ${streak(s)} day(s). A day counts when every scheduled step for that day is marked done.`

  if (has(q, 'hello', 'hi', 'hey')) return `Hi${s.profile.name ? ' ' + s.profile.name : ''}. I can help you organise your routine, understand your skip patterns, or plan how to track your experience. Pick a question below or type your own.`

  if (has(q, 'what are my products', 'my products', 'my routine')) {
    return hasRoutine ? `You have ${names.length} product(s) saved: ${names.join(', ')}.` : 'You have no products saved yet.'
  }

  return 'I am a rule-based helper, so I may not understand that one. I can help with: organising products, what to do after a missed day, making your routine easier, tracking your experience, reminders, and a summary of your week.\n\nFor product-specific questions, check your pack or contact the brand support team.'
}
