import { useState } from 'react'
import { Pencil, Trash2, Bell, BellOff, Info } from 'lucide-react'
import { Button, Card, Empty, Label, PageHead, Tag, inputCls, Notice } from '../components/ui'
import ProductForm from '../components/ProductForm'
import { useApp } from '../store'
import { DOW } from '../lib/dates'

export default function Routine() {
  const { state, addProduct, updateProduct, removeProduct, setProfile } = useApp()
  const [editing, setEditing] = useState<string | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const p = state.profile

  return (
    <div className="space-y-6">
      <PageHead title="Routine builder" sub="Add the products you use, choose when you use them, and keep the instructions from your own pack alongside." />
      <Notice>RoutineIQ does not provide product instructions or medical advice. &quot;From your pack&quot; text is what you type in. Brand-provided instructions are not connected in this concept.</Notice>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-3">
          <h2 className="text-xl text-forest-950">Your products ({state.products.length})</h2>
          {state.products.length === 0 && <Empty title="No products yet" body="Use the form to add your first product." />}
          {state.products.map((x) => (
            <Card key={x.id} className="!p-4">
              {editing === x.id ? (
                <ProductForm initial={x} submitLabel="Save changes" onCancel={() => setEditing(null)} onSubmit={(d) => { updateProduct(x.id, d); setEditing(null) }} />
              ) : (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium">{x.name}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <Tag>{x.category}</Tag>
                        {x.slots.map((s) => <Tag key={s} tone="sand">{s === 'morning' ? 'Morning' : 'Evening'}</Tag>)}
                        <span className="text-xs text-ink-soft">{x.days.length === 7 ? 'Every day' : x.days.map((d) => DOW[d]).join(', ')}</span>
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button aria-label={x.reminder ? `Turn off reminder for ${x.name}` : `Turn on reminder for ${x.name}`} onClick={() => updateProduct(x.id, { reminder: !x.reminder })} className="rounded-lg p-2 text-ink-soft hover:bg-sand">{x.reminder ? <Bell size={16} /> : <BellOff size={16} />}</button>
                      <button aria-label={`Edit ${x.name}`} onClick={() => setEditing(x.id)} className="rounded-lg p-2 text-ink-soft hover:bg-sand"><Pencil size={16} /></button>
                      <button aria-label={`Delete ${x.name}`} onClick={() => { if (confirm(`Remove ${x.name}? Its activity log will also be removed.`)) removeProduct(x.id) }} className="rounded-lg p-2 text-ink-soft hover:bg-clay-50 hover:text-warn"><Trash2 size={16} /></button>
                    </div>
                  </div>
                  <button onClick={() => setOpen(open === x.id ? null : x.id)} className="mt-3 inline-flex items-center gap-1.5 text-sm text-forest-800 underline"><Info size={14} /> {open === x.id ? 'Hide instructions' : 'View instructions'}</button>
                  {open === x.id && (
                    <div className="mt-3 space-y-2 text-sm">
                      <div className="rounded-xl bg-forest-50 p-3"><p className="text-xs font-medium uppercase tracking-wide text-forest-800">From your pack (entered by you)</p><p className="mt-1 text-ink-soft">{x.instructions || 'Nothing entered. Check the label on your product.'}</p></div>
                      <div className="rounded-xl bg-sand/60 p-3"><p className="text-xs font-medium uppercase tracking-wide text-ink-soft">Brand-provided instructions</p><p className="mt-1 text-ink-soft">Not connected in this concept. A real integration would show verified brand content here.</p></div>
                    </div>
                  )}
                </>
              )}
            </Card>
          ))}
        </div>

        <div className="space-y-6">
          <Card>
            <h2 className="mb-4 text-xl text-forest-950">Add a product</h2>
            <ProductForm onSubmit={(d) => addProduct(d)} />
          </Card>
          <Card>
            <h2 className="mb-1 text-xl text-forest-950">Reminder times</h2>
            <p className="mb-4 text-xs text-ink-soft">Shown on your dashboard while the app is open.</p>
            <div className="grid grid-cols-2 gap-4">
              <div><Label htmlFor="rm">Morning</Label><input id="rm" type="time" className={inputCls} value={p.morningTime} onChange={(e) => setProfile({ morningTime: e.target.value || '08:00' })} /></div>
              <div><Label htmlFor="re">Evening</Label><input id="re" type="time" className={inputCls} value={p.eveningTime} onChange={(e) => setProfile({ eveningTime: e.target.value || '21:30' })} /></div>
            </div>
          </Card>
          {state.products.length === 0 && <Button variant="ghost" onClick={() => addProduct({ name: 'Example product (replace with yours)', category: 'Haircare', slots: ['evening'], days: [0,1,2,3,4,5,6], instructions: '', reminder: true })}>Add an example product to try the app</Button>}
        </div>
      </div>
    </div>
  )
}
