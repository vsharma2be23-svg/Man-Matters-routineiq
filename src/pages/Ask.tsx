import { useEffect, useRef, useState } from 'react'
import { Send, Trash2 } from 'lucide-react'
import { Button, Chip, PageHead, Notice, inputCls } from '../components/ui'
import { useApp } from '../store'
import { answer, STARTERS } from '../lib/assistant'
import { uid } from '../lib/dates'

export default function Ask() {
  const { state, pushChat, clearChat } = useApp()
  const [q, setQ] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [state.chat.length])

  const send = (text: string) => {
    const t = text.trim()
    if (!t) return
    pushChat([{ id: uid(), from: 'user', text: t.slice(0, 400) }, { id: uid(), from: 'bot', text: answer(t, state) }])
    setQ('')
  }

  return (
    <div className="space-y-5">
      <PageHead title="Ask RoutineIQ" sub="A helper for organising your routine, using the products and logs you have saved here."
        right={state.chat.length > 0 ? <Button variant="ghost" size="sm" onClick={clearChat}><Trash2 size={14} /> Clear chat</Button> : undefined} />
      <Notice>This is a rule-based helper, not an AI model. No external API is connected, and replies come from prepared answers filled with your own data. It cannot diagnose, assess symptoms, or advise on treatment.</Notice>

      <div className="flex min-h-[320px] flex-col rounded-2xl border border-sand-dark/70 bg-white/80">
        <div className="max-h-[52vh] flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
          {state.chat.length === 0 && <p className="py-10 text-center text-sm text-ink-soft">Pick a question below or type your own.</p>}
          {state.chat.map((m) => (
            <div key={m.id} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.from === 'user' ? 'bg-forest-800 text-paper' : 'bg-forest-50 text-ink'}`}>{m.text}</div>
            </div>
          ))}
          <div ref={endRef} />
        </div>
        <div className="border-t border-sand-dark/60 p-3">
          <div className="mb-3 flex flex-wrap gap-2">{STARTERS.map((s) => <Chip key={s} onClick={() => send(s)}>{s}</Chip>)}</div>
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send(q) }}>
            <input className={inputCls} value={q} maxLength={400} onChange={(e) => setQ(e.target.value)} placeholder="Ask about your routine" aria-label="Your question" />
            <Button type="submit" disabled={!q.trim()} aria-label="Send"><Send size={16} /></Button>
          </form>
        </div>
      </div>
    </div>
  )
}
