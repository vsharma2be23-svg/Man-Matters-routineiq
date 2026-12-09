import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, CalendarCheck, LineChart, BookOpen, MessageSquareHeart, Check } from 'lucide-react'
import { Button, Logo, Tag } from '../components/ui'
import Journey from '../components/Journey'
import { useApp } from '../store'

function Preview() {
  const bars = [60, 75, 50, 90, 80, 100, 66]
  return (
    <div className="relative mx-auto w-full max-w-md rounded-3xl border border-sand-dark/80 bg-white p-5 shadow-[0_30px_60px_-30px_rgba(20,41,31,0.35)]" aria-label="Sample dashboard preview">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-ink-soft">Good evening</p>
          <p className="font-display text-lg text-forest-950">Your routine is ready</p>
        </div>
        <Tag tone="clay">Sample preview</Tag>
      </div>
      <div className="mt-4 flex items-center gap-4 rounded-2xl bg-forest-50 p-4">
        <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="26" fill="none" stroke="#DDE8E0" strokeWidth="8" />
          <circle cx="32" cy="32" r="26" fill="none" stroke="#2E5844" strokeWidth="8" strokeLinecap="round" strokeDasharray="109 163" transform="rotate(-90 32 32)" />
        </svg>
        <div>
          <p className="text-sm font-medium text-forest-900">Today: 2 of 3 steps</p>
          <p className="text-xs text-ink-soft">Next up: evening product, 9:30 pm</p>
        </div>
      </div>
      <ul className="mt-4 space-y-2 text-sm">
        {['Morning: product one', 'Evening: product two'].map((t, i) => (
          <li key={t} className="flex items-center justify-between rounded-xl border border-sand-dark/70 px-3 py-2.5">
            <span>{t}</span>
            {i === 0 ? <span className="inline-flex items-center gap-1 text-forest-700"><Check size={16} /> Done</span> : <span className="rounded-lg bg-forest-800 px-2.5 py-1 text-xs text-paper">Mark done</span>}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex h-20 items-end gap-2" aria-hidden="true">
        {bars.map((b, i) => <div key={i} className="flex-1 rounded-t-md bg-forest-600/80" style={{ height: `${b}%` }} />)}
      </div>
      <p className="mt-2 text-center text-[11px] text-ink-soft">Weekly consistency (sample)</p>
    </div>
  )
}

export default function Landing() {
  const { state, loadDemo } = useApp()
  const nav = useNavigate()
  const startLabel = state.profile.onboarded ? 'Open my dashboard' : 'Build my routine'
  return (
    <div className="min-h-screen bg-paper">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <nav className="flex items-center gap-1 text-sm" aria-label="Landing">
          <a href="#how" className="hidden rounded-lg px-3 py-2 text-ink-soft hover:text-forest-900 sm:block">How it works</a>
          <Link to="/app/why" className="hidden rounded-lg px-3 py-2 text-ink-soft hover:text-forest-900 sm:block">Why RoutineIQ?</Link>
          <Button size="sm" onClick={() => nav(state.profile.onboarded ? '/app' : '/start')}>{startLabel}</Button>
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-8 lg:grid-cols-[1.1fr_0.9fr] lg:pt-14">
        <div>
          <Tag tone="sand">Independent concept for Man Matters customers</Tag>
          <h1 className="mt-5 text-4xl leading-[1.1] text-forest-950 sm:text-5xl">Your products are only the beginning. Let&apos;s build a routine that works for you.</h1>
          <p className="mt-5 max-w-xl text-lg text-ink-soft">RoutineIQ helps you work out what to use and when, see how consistent you actually are, keep honest notes on how you feel, and tell the brand what was unclear.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="md" onClick={() => nav(state.profile.onboarded ? '/app' : '/start')}>{startLabel} <ArrowRight size={16} /></Button>
            <Button variant="outline" onClick={() => { loadDemo(); nav('/app') }}>Explore with demo data</Button>
          </div>
          <p className="mt-4 text-sm text-ink-soft">No sign-up. Your data stays in this browser. Demo data is clearly labelled.</p>
        </div>
        <Preview />
      </section>

      <section className="border-y border-sand-dark/60 bg-white/60">
        <div className="mx-auto grid max-w-6xl gap-6 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { i: CalendarCheck, t: 'A routine you can follow', d: 'Group your products into a morning and an evening block with your own schedule and reminders.' },
            { i: LineChart, t: 'See consistency, not guesswork', d: 'Mark steps done or skipped, record why, and watch weekly patterns appear from your own data.' },
            { i: BookOpen, t: 'Keep honest progress notes', d: 'Add notes, ratings and photos by date. Compare entries side by side without clinical claims.' },
            { i: MessageSquareHeart, t: 'Be heard after you buy', d: 'Share what was confusing or hard. Feedback is organised so a brand team can act on it.' },
          ].map((b) => (
            <div key={b.t}>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest-50 text-forest-800"><b.i size={20} /></span>
              <h3 className="mt-4 text-lg text-forest-950">{b.t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{b.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-3xl text-forest-950">How it works</h2>
        <p className="mt-2 max-w-2xl text-ink-soft">A purchase is one moment. RoutineIQ covers the weeks after it.</p>
        <div className="mt-8"><Journey /></div>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            ['1. Tell us your setup', 'Pick your focus, add the products you use, and note what is hardest right now. Skip anything you like.'],
            ['2. Follow and log', 'Tick off each step or skip it with a reason. Your dashboard and charts update from what you log.'],
            ['3. Track and share', 'Record how things feel in the journal, ask the helper for routine ideas, and send feedback.'],
          ].map(([t, d]) => (
            <div key={t} className="rounded-2xl border border-sand-dark/70 bg-white/80 p-5">
              <p className="font-display text-lg text-forest-950">{t}</p>
              <p className="mt-1 text-sm text-ink-soft">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-forest-950">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-14 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-3xl text-paper">Try the full journey in two minutes.</h2>
            <p className="mt-2 max-w-xl text-sage">Set up your own routine, or open the app with clearly labelled demo data to see every screen populated.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button className="bg-paper !text-forest-950 hover:bg-white" onClick={() => nav('/start')}>Build my routine</Button>
            <Button variant="outline" className="!border-sage !text-paper hover:!bg-forest-900" onClick={() => { loadDemo(); nav('/app') }}>Explore demo</Button>
          </div>
        </div>
      </section>

      <footer className="mx-auto max-w-6xl px-5 py-10 text-sm text-ink-soft">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Logo />
          <div className="flex flex-wrap gap-5">
            <Link to="/privacy" className="hover:text-forest-900">Privacy</Link>
            <Link to="/privacy#support" className="hover:text-forest-900">Support</Link>
            <Link to="/privacy#disclaimer" className="hover:text-forest-900">Disclaimer</Link>
            <Link to="/app/why" className="hover:text-forest-900">Why RoutineIQ?</Link>
          </div>
        </div>
        <p className="mt-6 max-w-3xl text-xs leading-relaxed">RoutineIQ is an independent concept built for the Mosaic Wellness Fellowship Builder Challenge. It is not an official product of Man Matters or Mosaic Wellness, has no affiliation or endorsement, and does not provide medical advice.</p>
      </footer>
    </div>
  )
}
