import { useState } from 'react'
import { Check, SkipForward, Undo2 } from 'lucide-react'
import { Button, Tag, Empty } from './ui'
import SkipDialog from './SkipDialog'
import { useApp } from '../store'
import { findLog, tasksFor, type Task } from '../lib/logic'
import type { Slot } from '../types'
import { Link } from 'react-router-dom'

export default function TaskList({ date, readOnly }: { date: string; readOnly?: boolean }) {
  const { state, logTask, clearLog } = useApp()
  const [skipping, setSkipping] = useState<Task | null>(null)
  const tasks = tasksFor(state.products, date)

  if (state.products.length === 0)
    return <Empty title="No products in your routine yet" body="Add the products you use and RoutineIQ will build your morning and evening steps." action={<Link to="/app/routine"><Button>Add a product</Button></Link>} />
  if (tasks.length === 0)
    return <Empty title="Nothing scheduled for this day" body="None of your products are scheduled on this weekday. You can change days in the Routine builder." />

  const section = (slot: Slot, title: string) => {
    const list = tasks.filter((t) => t.slot === slot)
    if (!list.length) return null
    return (
      <div>
        <h3 className="mb-2 text-sm font-medium uppercase tracking-wide text-ink-soft">{title}</h3>
        <ul className="space-y-2">
          {list.map((t) => {
            const l = findLog(state.logs, date, t.product.id, t.slot)
            return (
              <li key={t.key} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sand-dark/70 bg-white px-4 py-3">
                <div className="min-w-0">
                  <p className={`truncate text-sm font-medium ${l?.status === 'done' ? 'text-ink-soft line-through' : ''}`}>{t.product.name}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-soft">
                    <Tag tone="sand">{t.product.category}</Tag>
                    {l?.status === 'skipped' && <span>Skipped: {l.reason}</span>}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {l ? (
                    <>
                      <span className={`inline-flex items-center gap-1 text-sm ${l.status === 'done' ? 'text-forest-700' : 'text-warn'}`}>
                        {l.status === 'done' ? <Check size={16} /> : <SkipForward size={16} />} {l.status === 'done' ? 'Done' : 'Skipped'}
                      </span>
                      {!readOnly && <Button size="sm" variant="ghost" aria-label={`Undo ${t.product.name}`} onClick={() => clearLog(date, t.product.id, t.slot)}><Undo2 size={14} /> Undo</Button>}
                    </>
                  ) : readOnly ? <span className="text-sm text-ink-soft">Not logged</span> : (
                    <>
                      <Button size="sm" onClick={() => logTask(date, t.product.id, t.slot, 'done')}><Check size={14} /> Done</Button>
                      <Button size="sm" variant="outline" onClick={() => setSkipping(t)}>Skip</Button>
                    </>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {section('morning', 'Morning')}
      {section('evening', 'Evening')}
      {skipping && (
        <SkipDialog title={`${skipping.product.name} (${skipping.slot})`} onClose={() => setSkipping(null)}
          onConfirm={(r, note) => { logTask(date, skipping.product.id, skipping.slot, 'skipped', r, note); setSkipping(null) }} />
      )}
    </div>
  )
}
