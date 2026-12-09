import { useState } from 'react'
import { Button, Chip, Label, inputCls } from './ui'
import { CATEGORIES, type Category, type Product, type Slot } from '../types'
import { DOW } from '../lib/dates'

type Draft = Omit<Product, 'id'>
const blank: Draft = { name: '', category: 'Haircare', slots: ['evening'], days: [0, 1, 2, 3, 4, 5, 6], instructions: '', reminder: true }

export default function ProductForm({ initial, onSubmit, onCancel, submitLabel = 'Add product' }: {
  initial?: Draft
  onSubmit: (d: Draft) => void
  onCancel?: () => void
  submitLabel?: string
}) {
  const [d, setD] = useState<Draft>(initial ?? blank)
  const [err, setErr] = useState<Record<string, string>>({})

  const toggleSlot = (s: Slot) => setD((p) => ({ ...p, slots: p.slots.includes(s) ? p.slots.filter((x) => x !== s) : [...p.slots, s] }))
  const toggleDay = (n: number) => setD((p) => ({ ...p, days: p.days.includes(n) ? p.days.filter((x) => x !== n) : [...p.days, n].sort() }))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (d.name.trim().length < 2) er.name = 'Enter the product name (at least 2 characters).'
    if (d.name.trim().length > 80) er.name = 'Keep the name under 80 characters.'
    if (d.slots.length === 0) er.slots = 'Pick morning, evening or both.'
    if (d.days.length === 0) er.days = 'Pick at least one day.'
    if (d.instructions.length > 600) er.instructions = 'Keep instructions under 600 characters.'
    setErr(er)
    if (Object.keys(er).length) return
    onSubmit({ ...d, name: d.name.trim(), instructions: d.instructions.trim() })
    if (!initial) setD(blank)
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div>
        <Label htmlFor="pname">Product name</Label>
        <input id="pname" className={inputCls} value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} placeholder="Type the name as printed on your pack" aria-invalid={!!err.name} />
        {err.name && <p role="alert" className="mt-1 text-sm text-warn">{err.name}</p>}
      </div>
      <div>
        <Label>Category</Label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => <Chip key={c} active={d.category === c} onClick={() => setD({ ...d, category: c as Category })}>{c}</Chip>)}
        </div>
      </div>
      <div>
        <Label>Time of day</Label>
        <div className="flex flex-wrap gap-2">
          <Chip active={d.slots.includes('morning')} onClick={() => toggleSlot('morning')}>Morning</Chip>
          <Chip active={d.slots.includes('evening')} onClick={() => toggleSlot('evening')}>Evening</Chip>
        </div>
        {err.slots && <p role="alert" className="mt-1 text-sm text-warn">{err.slots}</p>}
      </div>
      <div>
        <Label>Days</Label>
        <div className="flex flex-wrap gap-2">
          {DOW.map((n, i) => <Chip key={n} active={d.days.includes(i)} onClick={() => toggleDay(i)}>{n}</Chip>)}
        </div>
        {err.days && <p role="alert" className="mt-1 text-sm text-warn">{err.days}</p>}
      </div>
      <div>
        <Label htmlFor="pins" hint="optional">Usage instructions from your pack</Label>
        <textarea id="pins" rows={3} className={inputCls} value={d.instructions} onChange={(e) => setD({ ...d, instructions: e.target.value })} placeholder="Copy what is printed on your packaging. RoutineIQ does not provide medical or usage instructions." />
        {err.instructions && <p role="alert" className="mt-1 text-sm text-warn">{err.instructions}</p>}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={d.reminder} onChange={(e) => setD({ ...d, reminder: e.target.checked })} className="h-4 w-4 accent-[#2E5844]" /> Remind me about this product
      </label>
      <div className="flex gap-2">
        <Button type="submit">{submitLabel}</Button>
        {onCancel && <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  )
}
