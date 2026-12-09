import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Button, Card, Chip, Label, PageHead, Stars, inputCls, Notice, Empty } from '../components/ui'
import { useApp } from '../store'
import { fmtLong, today } from '../lib/dates'

export const FRICTIONS = [
  'Unsure how to use it',
  'Unsure which product is right for me',
  'Unsure whether it is working',
  'Unsure how long to continue',
  'Hard to stay consistent',
  'Too many steps or products',
  'Experienced discomfort',
  'Other',
]

export default function Feedback() {
  const { state, addFeedback } = useApp()
  const [productId, setProductId] = useState('general')
  const [sat, setSat] = useState(0)
  const [ease, setEase] = useState(0)
  const [diff, setDiff] = useState<string[]>([])
  const [concern, setConcern] = useState('')
  const [sugg, setSugg] = useState('')
  const [errs, setErrs] = useState<string[]>([])
  const [sent, setSent] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const er: string[] = []
    if (!sat) er.push('Please rate your overall satisfaction.')
    if (!ease) er.push('Please rate how easy it is to use.')
    if (concern.length > 500 || sugg.length > 500) er.push('Keep each text box under 500 characters.')
    setErrs(er)
    if (er.length) return
    addFeedback({ date: today(), productId, satisfaction: sat, ease, difficulties: diff, concern: concern.trim(), suggestion: sugg.trim() })
    setSat(0); setEase(0); setDiff([]); setConcern(''); setSugg(''); setSent(true)
  }

  const nameOf = (id: string) => (id === 'general' ? 'General' : state.products.find((p) => p.id === id)?.name ?? 'Removed product')
  const items = [...state.feedback].reverse()

  return (
    <div className="space-y-6">
      <PageHead title="Product experience and feedback" sub="Tell us how a product is working out for you in practice. Honest answers, including the unflattering ones, are the useful ones." />
      <Notice>Prototype note: feedback is saved on this device only. It is not sent to Man Matters or anyone else. See Customer Experience Insights for how a brand team could use it.</Notice>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <form onSubmit={submit} className="space-y-5" noValidate>
            <div>
              <Label htmlFor="fp">Which product is this about?</Label>
              <select id="fp" className={inputCls} value={productId} onChange={(e) => setProductId(e.target.value)}>
                <option value="general">General experience</option>
                {state.products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div><p className="mb-1 text-sm font-medium">Overall satisfaction</p><Stars value={sat} onChange={setSat} label="Overall satisfaction" /></div>
            <div><p className="mb-1 text-sm font-medium">Ease of use</p><Stars value={ease} onChange={setEase} label="Ease of use" /></div>
            <div>
              <p className="mb-2 text-sm font-medium">What has been difficult? <span className="font-normal text-ink-soft">(pick any)</span></p>
              <div className="flex flex-wrap gap-2">{FRICTIONS.map((f) => <Chip key={f} active={diff.includes(f)} onClick={() => setDiff((d) => d.includes(f) ? d.filter((x) => x !== f) : [...d, f])}>{f}</Chip>)}</div>
            </div>
            <div><Label htmlFor="fc" hint="optional">Any concern about the product?</Label><textarea id="fc" rows={3} maxLength={500} className={inputCls} value={concern} onChange={(e) => setConcern(e.target.value)} placeholder="If you had irritation or anything unusual, please also contact a doctor or the brand support team." /></div>
            <div><Label htmlFor="fs" hint="optional">How could this be better?</Label><textarea id="fs" rows={3} maxLength={500} className={inputCls} value={sugg} onChange={(e) => setSugg(e.target.value)} /></div>
            {errs.length > 0 && <ul role="alert" className="space-y-1 text-sm text-warn">{errs.map((e) => <li key={e}>{e}</li>)}</ul>}
            {sent && errs.length === 0 && <p role="status" className="flex items-center gap-2 text-sm text-forest-700"><CheckCircle2 size={16} /> Thank you. Your feedback was saved on this device.</p>}
            <Button type="submit">Submit feedback</Button>
          </form>
        </Card>

        <div>
          <h2 className="mb-3 text-xl text-forest-950">Your submissions ({items.length})</h2>
          {items.length === 0 ? <Empty title="Nothing submitted yet" body="Your feedback entries will appear here." /> : (
            <ul className="space-y-3">
              {items.map((f) => (
                <li key={f.id}><Card className="!p-4 text-sm">
                  <p className="font-medium">{nameOf(f.productId)} <span className="font-normal text-ink-soft">on {fmtLong(f.date)}</span></p>
                  <p className="mt-1 text-ink-soft">Satisfaction {f.satisfaction}/5, ease of use {f.ease}/5</p>
                  {f.difficulties.length > 0 && <p className="mt-1">Difficult: {f.difficulties.join(', ')}</p>}
                  {f.concern && <p className="mt-1">Concern: {f.concern}</p>}
                  {f.suggestion && <p className="mt-1">Suggestion: {f.suggestion}</p>}
                </Card></li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
