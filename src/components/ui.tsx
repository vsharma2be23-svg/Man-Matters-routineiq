import type { ReactNode, ButtonHTMLAttributes } from 'react'
import { Star } from 'lucide-react'

export const cx = (...a: (string | false | undefined | null)[]) => a.filter(Boolean).join(' ')

export const Card = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cx('rounded-2xl border border-sand-dark/70 bg-white/80 p-5 shadow-[0_1px_0_rgba(34,39,37,0.04)]', className)}>{children}</div>
)

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'outline' | 'danger'; size?: 'sm' | 'md' }
export const Button = ({ variant = 'primary', size = 'md', className, ...p }: BtnProps) => (
  <button
    {...p}
    className={cx(
      'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50',
      size === 'sm' ? 'px-3 py-1.5 text-sm' : 'px-4 py-2.5 text-sm',
      variant === 'primary' && 'bg-forest-800 text-paper hover:bg-forest-700',
      variant === 'outline' && 'border border-forest-800/30 text-forest-900 hover:bg-forest-50',
      variant === 'ghost' && 'text-forest-800 hover:bg-forest-50',
      variant === 'danger' && 'border border-warn/40 text-warn hover:bg-clay-50',
      className,
    )}
  />
)

export const Label = ({ children, htmlFor, hint }: { children: ReactNode; htmlFor?: string; hint?: string }) => (
  <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-ink">
    {children}
    {hint && <span className="ml-2 font-normal text-ink-soft">{hint}</span>}
  </label>
)

export const inputCls =
  'w-full rounded-xl border border-sand-dark bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-soft/70 focus:border-forest-600 focus:outline-none'

export const Chip = ({ active, onClick, children, disabled }: { active?: boolean; onClick?: () => void; children: ReactNode; disabled?: boolean }) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    aria-pressed={active}
    className={cx(
      'rounded-full border px-3.5 py-1.5 text-sm transition-colors',
      active ? 'border-forest-800 bg-forest-800 text-paper' : 'border-sand-dark bg-white text-ink hover:border-forest-600',
    )}
  >
    {children}
  </button>
)

export const Tag = ({ children, tone = 'forest' }: { children: ReactNode; tone?: 'forest' | 'clay' | 'sand' }) => (
  <span
    className={cx(
      'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
      tone === 'forest' && 'bg-forest-50 text-forest-800',
      tone === 'clay' && 'bg-clay-50 text-warn',
      tone === 'sand' && 'bg-sand text-ink-soft',
    )}
  >
    {children}
  </span>
)

export const DemoTag = () => <Tag tone="clay">Illustrative demo data</Tag>

export const Stars = ({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) => (
  <div role="radiogroup" aria-label={label} className="flex gap-1">
    {[1, 2, 3, 4, 5].map((n) => (
      <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} of 5`} onClick={() => onChange(n)} className="rounded p-1">
        <Star size={22} className={n <= value ? 'fill-clay text-clay' : 'text-sand-dark'} />
      </button>
    ))}
  </div>
)

export const Empty = ({ title, body, action }: { title: string; body: string; action?: ReactNode }) => (
  <div className="rounded-2xl border border-dashed border-sand-dark bg-white/50 p-8 text-center">
    <p className="font-display text-lg text-forest-900">{title}</p>
    <p className="mx-auto mt-1 max-w-md text-sm text-ink-soft">{body}</p>
    {action && <div className="mt-4 flex justify-center">{action}</div>}
  </div>
)

export const PageHead = ({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="text-2xl text-forest-950 sm:text-3xl">{title}</h1>
      {sub && <p className="mt-1 max-w-2xl text-sm text-ink-soft">{sub}</p>}
    </div>
    {right}
  </div>
)

export const Notice = ({ children, tone = 'sand' }: { children: ReactNode; tone?: 'sand' | 'clay' }) => (
  <div className={cx('rounded-xl px-4 py-3 text-sm', tone === 'sand' ? 'bg-sand/70 text-ink-soft' : 'bg-clay-50 text-warn')}>{children}</div>
)

export const Logo = ({ light }: { light?: boolean }) => (
  <span className="inline-flex items-center gap-2">
    <span className={cx('grid h-8 w-8 place-items-center rounded-[10px]', light ? 'bg-paper text-forest-900' : 'bg-forest-900 text-paper')}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
    </span>
    <span className={cx('font-display text-xl', light ? 'text-paper' : 'text-forest-950')}>RoutineIQ</span>
  </span>
)
