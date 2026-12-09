import { NavLink, Outlet, Link } from 'react-router-dom'
import { Home, ListChecks, CalendarCheck, BookImage, MessageCircle, MessageSquareHeart, BarChart3, Info, Menu } from 'lucide-react'
import { Logo, cx, Notice, Button } from './ui'
import { useApp } from '../store'

const items = [
  { to: '/app', label: 'Dashboard', icon: Home, end: true },
  { to: '/app/routine', label: 'Routine builder', icon: ListChecks },
  { to: '/app/tracker', label: 'Tracker', icon: CalendarCheck },
  { to: '/app/journal', label: 'Progress journal', icon: BookImage },
  { to: '/app/ask', label: 'Ask RoutineIQ', icon: MessageCircle },
  { to: '/app/feedback', label: 'Feedback', icon: MessageSquareHeart },
  { to: '/app/insights', label: 'CX Insights', icon: BarChart3 },
  { to: '/app/why', label: 'Why RoutineIQ?', icon: Info },
]
const mobile = [...items.slice(0, 4), { to: '/app/more', label: 'More', icon: Menu, end: false }]

export default function Layout() {
  const { state, resetAll, saveError } = useApp()
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-sand-dark/70 bg-forest-950 p-5 text-paper lg:flex">
        <Link to="/" aria-label="RoutineIQ home"><Logo light /></Link>
        <nav className="mt-8 flex flex-col gap-1" aria-label="Main">
          {items.map((i) => (
            <NavLink key={i.to} to={i.to} end={i.end}
              className={({ isActive }) => cx('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors', isActive ? 'bg-forest-800 text-paper' : 'text-sage hover:bg-forest-900 hover:text-paper')}>
              <i.icon size={18} /> {i.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto space-y-2 text-xs text-sage">
          <p>Independent concept for Man Matters customers. Not an official Man Matters or Mosaic Wellness product.</p>
          <Link to="/privacy" className="underline">Privacy and disclaimer</Link>
        </div>
      </aside>

      <div className="min-w-0 pb-24 lg:pb-0">
        <header className="flex items-center justify-between border-b border-sand-dark/60 bg-paper/90 px-4 py-3 backdrop-blur lg:hidden">
          <Link to="/" aria-label="RoutineIQ home"><Logo /></Link>
          <Link to="/app/why" className="text-sm text-forest-800 underline">Why RoutineIQ?</Link>
        </header>
        {state.demo && (
          <div className="mx-auto max-w-5xl px-4 pt-4 sm:px-8">
            <Notice tone="clay">
              <span className="flex flex-wrap items-center justify-between gap-2">
                <span>You are viewing illustrative demo data, not a real person or real customer data.</span>
                <Button size="sm" variant="danger" onClick={() => { if (confirm('Clear demo data and start fresh?')) resetAll() }}>Clear demo data</Button>
              </span>
            </Notice>
          </div>
        )}
        {saveError && (
          <div className="mx-auto max-w-5xl px-4 pt-4 sm:px-8"><Notice tone="clay">Your browser blocked saving data on this device. Changes will be lost when you close the tab.</Notice></div>
        )}
        <main className="fade-in mx-auto max-w-5xl px-4 py-6 sm:px-8 sm:py-10"><Outlet /></main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-sand-dark bg-paper/95 backdrop-blur lg:hidden" aria-label="Main mobile">
        {mobile.map((i) => (
          <NavLink key={i.to} to={i.to} end={i.end}
            className={({ isActive }) => cx('flex flex-col items-center gap-1 py-2.5 text-[11px]', isActive ? 'text-forest-800' : 'text-ink-soft')}>
            <i.icon size={20} /> {({ 'Routine builder': 'Routine', 'Progress journal': 'Journal' } as Record<string, string>)[i.label] ?? i.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
