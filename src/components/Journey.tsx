import { ShoppingBag, UserCheck, ListChecks, CalendarCheck, LineChart, MessageSquareHeart, Sparkles, ChevronRight } from 'lucide-react'
import { cx } from './ui'

const steps = [
  { icon: ShoppingBag, t: 'Purchase', d: 'Already happens on the brand site, Amazon or in stores', outside: true },
  { icon: UserCheck, t: 'Onboarding', d: 'Tell us what you use and what is hard' },
  { icon: ListChecks, t: 'Personal routine', d: 'Morning and evening, from your own products' },
  { icon: CalendarCheck, t: 'Daily usage', d: 'Mark done or skip, with a reason' },
  { icon: LineChart, t: 'Progress tracking', d: 'Consistency charts, notes, photos' },
  { icon: MessageSquareHeart, t: 'Feedback', d: 'Say what was unclear or difficult' },
  { icon: Sparkles, t: 'Improved experience', d: 'Brand sees patterns, customer gets clearer help' },
]

export default function Journey({ dark }: { dark?: boolean }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7 lg:gap-2" aria-label="Customer journey">
      {steps.map((s, i) => (
        <li key={s.t} className="relative">
          <div className={cx('h-full rounded-2xl border p-4', dark ? 'border-forest-700 bg-forest-900 text-paper' : s.outside ? 'border-dashed border-sand-dark bg-white/50' : 'border-sand-dark/70 bg-white/80')}>
            <span className={cx('grid h-9 w-9 place-items-center rounded-xl', dark ? 'bg-forest-800 text-sage' : s.outside ? 'bg-sand text-ink-soft' : 'bg-forest-50 text-forest-800')}><s.icon size={18} /></span>
            <p className="mt-3 font-display text-base">{s.t}</p>
            <p className={cx('mt-1 text-xs leading-relaxed', dark ? 'text-sage' : 'text-ink-soft')}>{s.d}</p>
            {s.outside && <p className="mt-2 text-[10px] uppercase tracking-wide text-ink-soft">Where journeys end today</p>}
          </div>
          {i < steps.length - 1 && <ChevronRight size={16} className="absolute -right-2.5 top-1/2 hidden -translate-y-1/2 text-sand-dark lg:block" />}
        </li>
      ))}
    </ol>
  )
}
