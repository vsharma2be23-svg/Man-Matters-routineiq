import { useState } from 'react'
import { X } from 'lucide-react'
import { Button, Chip, inputCls } from './ui'
import { SKIP_REASONS, type SkipReason } from '../types'

export default function SkipDialog({ title, onClose, onConfirm }: { title: string; onClose: () => void; onConfirm: (r: SkipReason, note: string) => void }) {
  const [reason, setReason] = useState<SkipReason | ''>('')
  const [note, setNote] = useState('')
  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-forest-950/50 p-0 sm:place-items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Why are you skipping?">
      <div className="fade-in w-full max-w-md rounded-t-3xl bg-paper p-6 sm:rounded-3xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl text-forest-950">Skip this step?</h3>
            <p className="mt-1 text-sm text-ink-soft">{title}. Telling us why helps spot patterns. There is no wrong answer.</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1 text-ink-soft hover:bg-sand"><X size={20} /></button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {SKIP_REASONS.map((r) => <Chip key={r} active={reason === r} onClick={() => setReason(r)}>{r}</Chip>)}
        </div>
        <textarea className={inputCls + ' mt-4'} rows={2} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note (optional)" aria-label="Optional note" />
        {reason === 'Experienced discomfort' && (
          <p className="mt-3 rounded-xl bg-clay-50 px-3 py-2 text-sm text-warn">If you have irritation or anything unusual, stop using the product and speak to a doctor or the brand support team.</p>
        )}
        <div className="mt-5 flex gap-2">
          <Button disabled={!reason} onClick={() => reason && onConfirm(reason, note.trim())}>Save skip</Button>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </div>
  )
}
