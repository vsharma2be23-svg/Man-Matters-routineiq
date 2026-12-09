import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import { Button, Chip, Label, inputCls, Logo, Tag } from '../components/ui'
import ProductForm from '../components/ProductForm'
import { useApp } from '../store'
import { DIFFICULTIES, type Focus } from '../types'

const FOCUS: Focus[] = ['Haircare', 'Skincare', 'Grooming', 'Multiple']
const FREQ = ['Every day', 'Most days', 'A few times a week', 'Once in a while', 'I have not started yet']
const TOTAL = 6

export default function Onboarding() {
  const { state, setProfile, addProduct, removeProduct } = useApp()
  const nav = useNavigate()
  const [step, setStep] = useState(0)
  const [err, setErr] = useState('')
  const p = state.profile

  const next = () => {
    if (step === 0 && !p.focus) { setErr('Pick one focus to continue. You can change it later.'); return }
    if (step === 3 && p.difficulty === 'Other' && p.difficultyOther.trim().length === 0) { setErr('Tell us a few words, or pick another option or skip.'); return }
    setErr('')
    if (step < TOTAL - 1) setStep(step + 1)
    else { setProfile({ onboarded: true }); nav('/app') }
  }
  const skip = () => { setErr(''); if (step < TOTAL - 1) setStep(step + 1); else { setProfile({ onboarded: true }); nav('/app') } }

  return (
    <div className="min-h-screen bg-paper">
      <header className="mx-auto flex max-w-2xl items-center justify-between px-5 py-5">
        <Link to="/" aria-label="RoutineIQ home"><Logo /></Link>
        <span className="text-sm text-ink-soft">Step {step + 1} of {TOTAL}</span>
      </header>
      <div className="mx-auto max-w-2xl px-5">
        <div className="h-1.5 overflow-hidden rounded-full bg-sand" role="progressbar" aria-valuemin={0} aria-valuemax={TOTAL} aria-valuenow={step + 1}>
          <div className="h-full rounded-full bg-forest-700 transition-all" style={{ width: `${((step + 1) / TOTAL) * 100}%` }} />
        </div>
        <div key={step} className="fade-in mt-8 rounded-3xl border border-sand-dark/70 bg-white/80 p-6 sm:p-8">
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl text-forest-950">What are you primarily focusing on?</h1>
                <p className="mt-1 text-sm text-ink-soft">This shapes your journal prompts. Required.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {FOCUS.map((f) => <Chip key={f} active={p.focus === f} onClick={() => { setProfile({ focus: f }); setErr('') }}>{f}</Chip>)}
              </div>
              <div>
                <Label htmlFor="nm" hint="optional">What should we call you?</Label>
                <input id="nm" className={inputCls} value={p.name} maxLength={30} onChange={(e) => setProfile({ name: e.target.value })} placeholder="First name or nickname" />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl text-forest-950">Which Man Matters products do you currently use?</h1>
                <p className="mt-1 text-sm text-ink-soft">Type the names as printed on your packs. You can add more later. Optional.</p>
              </div>
              {state.products.length > 0 && (
                <ul className="space-y-2">
                  {state.products.map((x) => (
                    <li key={x.id} className="flex items-center justify-between rounded-xl border border-sand-dark/70 px-3 py-2 text-sm">
                      <span>{x.name} <Tag tone="sand">{x.category}</Tag></span>
                      <button aria-label={`Remove ${x.name}`} onClick={() => removeProduct(x.id)} className="rounded-lg p-1.5 text-ink-soft hover:bg-clay-50 hover:text-warn"><Trash2 size={16} /></button>
                    </li>
                  ))}
                </ul>
              )}
              <ProductForm onSubmit={(d) => addProduct(d)} />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl text-forest-950">How often do you follow your routine right now?</h1>
                <p className="mt-1 text-sm text-ink-soft">An honest answer is the useful one. Optional.</p>
              </div>
              <div className="flex flex-wrap gap-2">{FREQ.map((f) => <Chip key={f} active={p.frequency === f} onClick={() => setProfile({ frequency: f })}>{f}</Chip>)}</div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl text-forest-950">What is your biggest difficulty?</h1>
                <p className="mt-1 text-sm text-ink-soft">Pick the closest one. Optional.</p>
              </div>
              <div className="flex flex-col gap-2">
                {DIFFICULTIES.map((d) => (
                  <label key={d} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm ${p.difficulty === d ? 'border-forest-700 bg-forest-50' : 'border-sand-dark bg-white'}`}>
                    <input type="radio" name="diff" className="accent-[#2E5844]" checked={p.difficulty === d} onChange={() => { setProfile({ difficulty: d }); setErr('') }} /> {d}
                  </label>
                ))}
              </div>
              {p.difficulty === 'Other' && <input className={inputCls} aria-label="Describe your difficulty" value={p.difficultyOther} maxLength={120} onChange={(e) => setProfile({ difficultyOther: e.target.value })} placeholder="In a few words" />}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl text-forest-950">What would you like to improve about your routine?</h1>
                <p className="mt-1 text-sm text-ink-soft">In your own words. Optional.</p>
              </div>
              <textarea className={inputCls} rows={4} maxLength={300} value={p.improve} onChange={(e) => setProfile({ improve: e.target.value })} placeholder="For example: be more regular in the evening" aria-label="What would you like to improve" />
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl text-forest-950">When should we remind you?</h1>
                <p className="mt-1 text-sm text-ink-soft">Reminders show inside the app while it is open. You can change these later.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><Label htmlFor="mt">Morning</Label><input id="mt" type="time" className={inputCls} value={p.morningTime} onChange={(e) => setProfile({ morningTime: e.target.value || '08:00' })} /></div>
                <div><Label htmlFor="et">Evening</Label><input id="et" type="time" className={inputCls} value={p.eveningTime} onChange={(e) => setProfile({ eveningTime: e.target.value || '21:30' })} /></div>
              </div>
            </div>
          )}

          {err && <p role="alert" className="mt-4 text-sm text-warn">{err}</p>}
          <div className="mt-8 flex items-center justify-between">
            <Button variant="ghost" onClick={() => { setErr(''); step === 0 ? nav('/') : setStep(step - 1) }}>Back</Button>
            <div className="flex gap-2">
              {step > 0 && <Button variant="ghost" onClick={skip}>Skip</Button>}
              <Button onClick={next}>{step === TOTAL - 1 ? 'Build my dashboard' : 'Continue'}</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
