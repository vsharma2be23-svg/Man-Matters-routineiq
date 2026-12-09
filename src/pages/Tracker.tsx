import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from 'recharts'
import { Card, PageHead, Notice, Tag } from '../components/ui'
import TaskList from '../components/TaskList'
import { useApp } from '../store'
import { adherence, dayStats, skipBreakdown, suggestionsFrom, weekSeries } from '../lib/logic'
import { DOW, fmtLong, fmtShort, lastNDays, parse, today } from '../lib/dates'

export default function Tracker() {
  const { state } = useApp()
  const [date, setDate] = useState(today())
  const days = lastNDays(14)
  const series = useMemo(() => weekSeries(state, 14).map((d) => ({ ...d, label: fmtShort(d.date) })), [state])
  const st = dayStats(state, date)
  const sb = skipBreakdown(state.logs)
  const reasons = Object.entries(sb.reasons).sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n }))
  const sug = suggestionsFrom(state)
  const a7 = adherence(state, 7)
  const history = state.logs.filter((l) => l.status === 'skipped').sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8)
  const nameOf = (id: string) => state.products.find((p) => p.id === id)?.name ?? 'Removed product'

  return (
    <div className="space-y-6">
      <PageHead title="Daily routine tracker" sub="Mark steps done or skipped, record why, and review the last two weeks. You can log or fix any of the past 14 days." />

      <Card>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2" role="tablist" aria-label="Pick a day">
          {days.map((d) => {
            const s = dayStats(state, d)
            const sel = d === date
            return (
              <button key={d} role="tab" aria-selected={sel} onClick={() => setDate(d)}
                className={`flex min-w-[60px] flex-col items-center rounded-xl border px-3 py-2 text-xs ${sel ? 'border-forest-800 bg-forest-800 text-paper' : 'border-sand-dark bg-white hover:border-forest-600'}`}>
                <span>{DOW[parse(d).getDay()]}</span><span className="font-display text-lg">{parse(d).getDate()}</span>
                <span className={sel ? 'text-sage' : 'text-ink-soft'}>{s.total ? `${s.done}/${s.total}` : '-'}</span>
              </button>
            )
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl text-forest-950">{fmtLong(date)}</h2>
          <Tag>{st.total ? `${Math.round((st.done / st.total) * 100)}% complete` : 'Nothing scheduled'}</Tag>
        </div>
        <div className="mt-4"><TaskList date={date} /></div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-xl text-forest-950">Consistency, last 14 days</h2>
          <p className="mb-3 text-xs text-ink-soft">Last 7 days: {a7.total ? `${a7.pct}% (${a7.done} of ${a7.total} steps)` : 'no data yet'}</p>
          {series.every((s) => s.total === 0) ? <p className="py-10 text-center text-sm text-ink-soft">Add products and log steps to see your chart.</p> : (
            <div className="h-56" role="img" aria-label="Bar chart of daily completion for the last 14 days">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={series} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#E9E3D5" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} interval={1} />
                  <YAxis domain={[0, 100]} ticks={[0, 50, 100]} tickLine={false} axisLine={false} fontSize={12} unit="%" />
                  <Tooltip cursor={{ fill: '#EDF3EE' }} formatter={(v) => [`${v}%`, 'Completed']} />
                  <Bar dataKey="pct" radius={[5, 5, 0, 0]}>{series.map((d) => <Cell key={d.date} fill={d.date === date ? '#B0714A' : '#3B6F56'} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
        <Card>
          <h2 className="text-xl text-forest-950">Why steps get missed</h2>
          <p className="mb-3 text-xs text-ink-soft">Morning skips: {sb.slots.morning}. Evening skips: {sb.slots.evening}.</p>
          {reasons.length === 0 ? <p className="py-10 text-center text-sm text-ink-soft">No skips logged yet. When you skip a step, the reason shows up here.</p> : (
            <div className="h-56" role="img" aria-label="Bar chart of skip reasons">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={reasons} layout="vertical" margin={{ top: 4, right: 12, left: 30, bottom: 0 }}>
                  <CartesianGrid horizontal={false} stroke="#E9E3D5" />
                  <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis type="category" dataKey="name" width={120} tickLine={false} axisLine={false} fontSize={12} />
                  <Tooltip cursor={{ fill: '#EDF3EE' }} formatter={(v) => [v, 'Skips']} />
                  <Bar dataKey="n" fill="#B0714A" radius={[0, 5, 5, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      <Card>
        <h2 className="text-xl text-forest-950">Patterns and suggestions</h2>
        {sug.length === 0 ? <p className="mt-2 text-sm text-ink-soft">No clear pattern yet. After a few skipped steps with reasons, suggestions will appear here. They never change your product instructions.</p> : (
          <div className="mt-3 grid gap-3 md:grid-cols-2">{sug.map((s) => <div key={s.id} className="rounded-xl bg-forest-50 p-4"><p className="font-medium text-forest-900">{s.title}</p><p className="mt-1 text-sm text-ink-soft">{s.body}</p></div>)}</div>
        )}
      </Card>

      <Card>
        <h2 className="mb-3 text-xl text-forest-950">Recent skipped steps</h2>
        {history.length === 0 ? <p className="text-sm text-ink-soft">Nothing skipped. Nice and steady.</p> : (
          <ul className="divide-y divide-sand-dark/60 text-sm">
            {history.map((l) => <li key={l.id} className="flex flex-wrap justify-between gap-2 py-2"><span>{fmtShort(l.date)} ({l.slot}): {nameOf(l.productId)}</span><span className="text-ink-soft">{l.reason}{l.note ? `: ${l.note}` : ''}</span></li>)}
          </ul>
        )}
      </Card>
      <Notice>Consistency here means how often you logged a step as done. It does not measure whether a product is working.</Notice>
    </div>
  )
}
