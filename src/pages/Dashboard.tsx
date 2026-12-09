import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from 'recharts'
import { Bell, Flame, Plus, BookImage, MessageCircle, MessageSquareHeart, CalendarCheck, Lightbulb } from 'lucide-react'
import { Button, Card, Notice, PageHead } from '../components/ui'
import TaskList from '../components/TaskList'
import { useApp } from '../store'
import { adherence, dayStats, streak, suggestionsFrom, weekSeries, tasksFor, findLog } from '../lib/logic'
import { DOW, fmtLong, parse, today } from '../lib/dates'

const greeting = () => {
  const h = new Date().getHours()
  return h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

function Ring({ pct }: { pct: number }) {
  const r = 42, c = 2 * Math.PI * r
  return (
    <svg width="112" height="112" viewBox="0 0 112 112" role="img" aria-label={`${pct}% of today's steps complete`}>
      <circle cx="56" cy="56" r={r} fill="none" stroke="#DDE8E0" strokeWidth="10" />
      <circle cx="56" cy="56" r={r} fill="none" stroke="#2E5844" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(c * pct) / 100} ${c}`} transform="rotate(-90 56 56)" style={{ transition: 'stroke-dasharray .5s ease' }} />
      <text x="56" y="62" textAnchor="middle" className="font-display" fontSize="24" fill="#14291F">{pct}%</text>
    </svg>
  )
}

export default function Dashboard() {
  const { state } = useApp()
  const date = today()
  const st = dayStats(state, date)
  const pct = st.total ? Math.round((st.done / st.total) * 100) : 0
  const sk = streak(state)
  const week = useMemo(() => weekSeries(state, 7).map((d) => ({ ...d, label: DOW[parse(d.date).getDay()] })), [state])
  const adh = adherence(state, 7)
  const sug = suggestionsFrom(state)
  const lastJ = [...state.journal].sort((a, b) => b.date.localeCompare(a.date))[0]
  const name = state.profile.name.trim()

  // In-app reminders (and optional browser notifications) while the app is open.
  const [now, setNow] = useState(new Date())
  const [perm, setPerm] = useState<NotificationPermission | 'unsupported'>(typeof Notification === 'undefined' ? 'unsupported' : Notification.permission)
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(t) }, [])
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const due = (['morning', 'evening'] as const).filter((s) => {
    const time = s === 'morning' ? state.profile.morningTime : state.profile.eveningTime
    if (hhmm < time) return false
    return tasksFor(state.products, date).some((t) => t.slot === s && t.product.reminder && !findLog(state.logs, date, t.product.id, s))
  })
  useEffect(() => {
    if (perm !== 'granted') return
    due.forEach((s) => {
      const k = `routineiq.notified.${date}.${s}`
      if (!sessionStorage.getItem(k)) {
        sessionStorage.setItem(k, '1')
        try { new Notification('RoutineIQ', { body: `Time for your ${s} routine.` }) } catch { /* ignored */ }
      }
    })
  }, [due.join(','), perm, date])

  const askPerm = async () => { if (typeof Notification !== 'undefined') setPerm(await Notification.requestPermission()) }

  return (
    <div className="space-y-6">
      <PageHead
        title={`${greeting()}${name ? ', ' + name : ''}`}
        sub={`${fmtLong(date)}. ${state.products.length ? 'Your routine is ready.' : 'Add your first product to build your routine.'}`}
        right={<Link to="/app/routine"><Button variant="outline"><Plus size={16} /> Add product</Button></Link>}
      />

      {due.length > 0 && (
        <Notice tone="clay">
          <span className="flex flex-wrap items-center gap-2"><Bell size={16} /> It is time for your {due.join(' and ')} routine. Steps are still pending below.</span>
        </Notice>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="flex items-center gap-5">
          <Ring pct={pct} />
          <div>
            <p className="text-sm text-ink-soft">Today&apos;s progress</p>
            <p className="font-display text-2xl text-forest-950">{st.done}/{st.total} <span className="text-base text-ink-soft">steps</span></p>
            <p className="text-xs text-ink-soft">{st.pending} pending{st.skipped ? `, ${st.skipped} skipped` : ''}</p>
          </div>
        </Card>
        <Card>
          <p className="flex items-center gap-2 text-sm text-ink-soft"><Flame size={16} className="text-clay" /> Current streak</p>
          <p className="mt-1 font-display text-4xl text-forest-950">{sk}<span className="ml-1 text-base text-ink-soft">day{sk === 1 ? '' : 's'}</span></p>
          <p className="mt-1 text-xs text-ink-soft">A day counts when every scheduled step is done.</p>
        </Card>
        <Card>
          <p className="text-sm text-ink-soft">Last 7 days</p>
          <p className="mt-1 font-display text-4xl text-forest-950">{adh.total ? `${adh.pct}%` : 'No data'}</p>
          <p className="mt-1 text-xs text-ink-soft">{adh.done} of {adh.total} scheduled steps done. This measures consistency only.</p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card>
          <h2 className="mb-4 text-xl text-forest-950">Today&apos;s routine</h2>
          <TaskList date={date} />
        </Card>
        <div className="space-y-6">
          <Card>
            <h2 className="text-xl text-forest-950">Weekly adherence</h2>
            <p className="mb-3 text-xs text-ink-soft">Share of scheduled steps marked done, by day.</p>
            {adh.total === 0 ? <p className="py-8 text-center text-sm text-ink-soft">Complete a step to see your chart.</p> : (
              <div className="h-48" role="img" aria-label="Bar chart of daily completion for the last 7 days">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={week} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="#E9E3D5" />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
                    <YAxis domain={[0, 100]} ticks={[0, 50, 100]} tickLine={false} axisLine={false} fontSize={12} unit="%" />
                    <Tooltip cursor={{ fill: '#EDF3EE' }} formatter={(v) => [`${v}%`, 'Completed']} labelFormatter={(_, p) => (p?.[0]?.payload?.date ? fmtLong(p[0].payload.date) : '')} />
                    <Bar dataKey="pct" radius={[6, 6, 0, 0]}>{week.map((d) => <Cell key={d.date} fill={d.date === date ? '#B0714A' : '#3B6F56'} />)}</Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
          <Card>
            <h2 className="text-xl text-forest-950">Progress summary</h2>
            <ul className="mt-3 space-y-2 text-sm text-ink-soft">
              <li>{state.products.length} product{state.products.length === 1 ? '' : 's'} in your routine</li>
              <li>{state.journal.length} journal entr{state.journal.length === 1 ? 'y' : 'ies'}{lastJ ? `, latest on ${fmtLong(lastJ.date)}` : ''}</li>
              <li>{state.feedback.length} feedback submission{state.feedback.length === 1 ? '' : 's'}</li>
            </ul>
          </Card>
        </div>
      </div>

      {sug.length > 0 && (
        <Card>
          <h2 className="flex items-center gap-2 text-xl text-forest-950"><Lightbulb size={20} className="text-clay" /> Patterns from your log</h2>
          <p className="mb-3 mt-1 text-xs text-ink-soft">Suggestions are based only on your own skip reasons. They never change product instructions.</p>
          <div className="grid gap-3 md:grid-cols-2">
            {sug.map((s) => (
              <div key={s.id} className="rounded-xl bg-forest-50 p-4"><p className="font-medium text-forest-900">{s.title}</p><p className="mt-1 text-sm text-ink-soft">{s.body}</p></div>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <h2 className="mb-3 text-xl text-forest-950">Quick actions</h2>
        <div className="flex flex-wrap gap-2">
          <Link to="/app/tracker"><Button variant="outline"><CalendarCheck size={16} /> Review activity</Button></Link>
          <Link to="/app/journal"><Button variant="outline"><BookImage size={16} /> Add journal entry</Button></Link>
          <Link to="/app/ask"><Button variant="outline"><MessageCircle size={16} /> Ask RoutineIQ</Button></Link>
          <Link to="/app/feedback"><Button variant="outline"><MessageSquareHeart size={16} /> Give feedback</Button></Link>
          {perm === 'default' && <Button variant="ghost" onClick={askPerm}><Bell size={16} /> Allow browser reminders</Button>}
        </div>
        {perm === 'denied' && <p className="mt-2 text-xs text-ink-soft">Browser notifications are blocked. In-app reminders still appear here.</p>}
      </Card>
    </div>
  )
}
