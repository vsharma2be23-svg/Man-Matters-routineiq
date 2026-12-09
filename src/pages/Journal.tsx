import { useMemo, useRef, useState } from 'react'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ImagePlus, Trash2 } from 'lucide-react'
import { Button, Card, Empty, Label, PageHead, Stars, Tag, inputCls, Notice, Chip } from '../components/ui'
import { useApp } from '../store'
import { CATEGORIES, type Category, type JournalEntry } from '../types'
import { fmtLong, fmtShort, today } from '../lib/dates'
import { weekSeries } from '../lib/logic'

const PROMPTS: Record<Category, [string, string]> = {
  Haircare: ['Hair appearance', 'Hair texture'],
  Skincare: ['Skin appearance', 'Skin feel'],
  Grooming: ['Ease of routine', 'Product experience'],
  Supplement: ['How easy it is to take regularly', 'Your overall experience'],
}

const resize = (file: File): Promise<string> =>
  new Promise((res, rej) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const max = 640
      const k = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      res(c.toDataURL('image/jpeg', 0.7))
    }
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad image')) }
    img.src = url
  })

export default function Journal() {
  const { state, addJournal, removeJournal } = useApp()
  const defCat: Category = state.profile.focus && state.profile.focus !== 'Multiple' ? (state.profile.focus as Category) : 'Haircare'
  const [cat, setCat] = useState<Category>(defCat)
  const [a, setA] = useState(3)
  const [b, setB] = useState(3)
  const [note, setNote] = useState('')
  const [date, setDate] = useState(today())
  const [photo, setPhoto] = useState<string | undefined>()
  const [err, setErr] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const [cmpA, setCmpA] = useState('')
  const [cmpB, setCmpB] = useState('')

  const entries = useMemo(() => [...state.journal].sort((x, y) => y.date.localeCompare(x.date)), [state.journal])
  const byId = (id: string): JournalEntry | undefined => state.journal.find((j) => j.id === id)
  const ratingSeries = useMemo(() => [...state.journal].sort((x, y) => x.date.localeCompare(y.date)).map((j) => ({ label: fmtShort(j.date), a: j.ratingA, b: j.ratingB, cat: j.category })), [state.journal])
  const cons = useMemo(() => weekSeries(state, 14).map((d) => ({ label: fmtShort(d.date), pct: d.pct })), [state])
  const [pa, pb] = PROMPTS[cat]

  const onPhoto = async (f?: File) => {
    if (!f) return
    if (!f.type.startsWith('image/')) { setErr('Please choose an image file.'); return }
    if (f.size > 15 * 1024 * 1024) { setErr('That image is too large. Choose one under 15 MB.'); return }
    try { setPhoto(await resize(f)); setErr('') } catch { setErr('Could not read that image.') }
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (date > today()) { setErr('Entry date cannot be in the future.'); return }
    if (!note.trim() && !photo) { setErr('Add a note or a photo so the entry is useful later.'); return }
    if (note.length > 500) { setErr('Keep the note under 500 characters.'); return }
    addJournal({ date, category: cat, ratingA: a, ratingB: b, note: note.trim(), photo })
    setNote(''); setPhoto(undefined); setErr(''); if (fileRef.current) fileRef.current.value = ''
  }

  const left = byId(cmpA), right = byId(cmpB)

  return (
    <div className="space-y-6">
      <PageHead title="Progress journal" sub="Record how things look and feel over time, in your own words. Everything stays on this device." />
      <Notice>Photos and ratings are personal observations. They do not prove that a product works or has a clinical effect.</Notice>

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <h2 className="mb-4 text-xl text-forest-950">New entry</h2>
          <form onSubmit={submit} className="space-y-4" noValidate>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Category">{CATEGORIES.map((c) => <Chip key={c} active={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}</div>
            <div><Label htmlFor="jd">Date</Label><input id="jd" type="date" max={today()} className={inputCls} value={date} onChange={(e) => setDate(e.target.value || today())} /></div>
            <div><p className="mb-1 text-sm font-medium">{pa}</p><Stars value={a} onChange={setA} label={pa} /></div>
            <div><p className="mb-1 text-sm font-medium">{pb}</p><Stars value={b} onChange={setB} label={pb} /></div>
            <div><Label htmlFor="jn" hint="your observations">Notes</Label><textarea id="jn" rows={3} maxLength={500} className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What did you notice? Anything you want to remember?" /></div>
            <div>
              <Label>Photo <span className="font-normal text-ink-soft">(optional, stays on this device)</span></Label>
              <input ref={fileRef} type="file" accept="image/*" className="sr-only" id="jp" onChange={(e) => onPhoto(e.target.files?.[0])} />
              <label htmlFor="jp" className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-forest-700/50 px-4 py-2.5 text-sm text-forest-800 hover:bg-forest-50"><ImagePlus size={16} /> Choose photo</label>
              {photo && <div className="mt-3 flex items-center gap-3"><img src={photo} alt="Preview of your chosen progress photo" className="h-20 w-20 rounded-xl object-cover" /><Button type="button" size="sm" variant="ghost" onClick={() => { setPhoto(undefined); if (fileRef.current) fileRef.current.value = '' }}>Remove</Button></div>}
            </div>
            {err && <p role="alert" className="text-sm text-warn">{err}</p>}
            <Button type="submit">Save entry</Button>
          </form>
        </Card>

        <div className="space-y-6">
          <Card>
            <h2 className="text-xl text-forest-950">Your ratings over time</h2>
            <p className="mb-3 text-xs text-ink-soft">Your own 1 to 5 ratings per entry (the two prompts differ by category).</p>
            {ratingSeries.length < 2 ? <p className="py-8 text-center text-sm text-ink-soft">Add at least two entries to see a line.</p> : (
              <div className="h-48" role="img" aria-label="Line chart of journal ratings over time">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={ratingSeries} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="#E9E3D5" />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} />
                    <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tickLine={false} axisLine={false} fontSize={12} />
                    <Tooltip /><Legend />
                    <Line type="monotone" dataKey="a" name="First prompt" stroke="#2E5844" strokeWidth={2} dot />
                    <Line type="monotone" dataKey="b" name="Second prompt" stroke="#B0714A" strokeWidth={2} dot />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
          <Card>
            <h2 className="text-xl text-forest-950">Consistency alongside your notes</h2>
            <p className="mb-3 text-xs text-ink-soft">Daily completion, last 14 days, from the Tracker.</p>
            <div className="h-36" role="img" aria-label="Line chart of daily completion">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={cons} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#E9E3D5" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} interval={2} />
                  <YAxis domain={[0, 100]} ticks={[0, 50, 100]} unit="%" tickLine={false} axisLine={false} fontSize={12} />
                  <Tooltip formatter={(v) => [`${v}%`, 'Completed']} />
                  <Line type="monotone" dataKey="pct" stroke="#3B6F56" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>

      {entries.length >= 2 && (
        <Card>
          <h2 className="mb-1 text-xl text-forest-950">Compare two entries</h2>
          <p className="mb-4 text-xs text-ink-soft">Pick two dates to view side by side.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {[[cmpA, setCmpA, 'Earlier entry'], [cmpB, setCmpB, 'Later entry']].map(([v, set, lab]) => (
              <select key={lab as string} aria-label={lab as string} className={inputCls} value={v as string} onChange={(e) => (set as (x: string) => void)(e.target.value)}>
                <option value="">{lab as string}</option>
                {entries.map((j) => <option key={j.id} value={j.id}>{fmtShort(j.date)} ({j.category}){j.photo ? ', photo' : ''}</option>)}
              </select>
            ))}
          </div>
          {left && right && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {[left, right].map((j) => (
                <div key={j.id} className="rounded-xl border border-sand-dark/70 p-4 text-sm">
                  <p className="font-medium">{fmtLong(j.date)} <Tag>{j.category}</Tag></p>
                  {j.photo ? <img src={j.photo} alt={`Progress photo from ${fmtLong(j.date)}`} className="mt-3 aspect-square w-full rounded-xl object-cover" /> : <p className="mt-3 rounded-xl bg-sand/60 p-6 text-center text-xs text-ink-soft">No photo</p>}
                  <p className="mt-3 text-ink-soft">{PROMPTS[j.category][0]}: {j.ratingA}/5. {PROMPTS[j.category][1]}: {j.ratingB}/5.</p>
                  <p className="mt-2">{j.note || 'No note.'}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      <div>
        <h2 className="mb-3 text-xl text-forest-950">Timeline</h2>
        {entries.length === 0 ? <Empty title="No entries yet" body="Your first entry sets a starting point. Add a note, a rating, and a photo if you like." /> : (
          <ol className="space-y-3 border-l-2 border-forest-100 pl-5">
            {entries.map((j) => (
              <li key={j.id} className="relative">
                <span className="absolute -left-[27px] top-2 h-3 w-3 rounded-full bg-forest-600" />
                <Card className="!p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-medium">{fmtLong(j.date)} <Tag>{j.category}</Tag></p>
                    <button aria-label="Delete entry" onClick={() => { if (confirm('Delete this entry?')) removeJournal(j.id) }} className="rounded-lg p-1.5 text-ink-soft hover:bg-clay-50 hover:text-warn"><Trash2 size={16} /></button>
                  </div>
                  <div className="mt-2 flex gap-4">
                    {j.photo && <img src={j.photo} alt={`Progress photo from ${fmtLong(j.date)}`} className="h-24 w-24 rounded-xl object-cover" />}
                    <div className="text-sm"><p className="text-ink-soft">{PROMPTS[j.category][0]}: {j.ratingA}/5. {PROMPTS[j.category][1]}: {j.ratingB}/5.</p><p className="mt-1.5">{j.note}</p></div>
                  </div>
                </Card>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  )
}
