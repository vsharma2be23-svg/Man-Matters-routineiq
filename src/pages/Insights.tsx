import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, DemoTag, PageHead, Notice, Tag } from '../components/ui'
import { useApp } from '../store'
import { adherence, skipBreakdown } from '../lib/logic'
import { FRICTIONS } from './Feedback'

// Hand-written illustrative numbers to show the layout of a brand-side view. NOT real data.
const DEMO_FRICTION = [
  { name: 'Unsure whether it is working', n: 34 },
  { name: 'Hard to stay consistent', n: 29 },
  { name: 'Unsure how long to continue', n: 22 },
  { name: 'Unsure how to use it', n: 14 },
  { name: 'Too many steps or products', n: 9 },
]
const DEMO_FEEDBACK = [
  { name: 'Usage guidance', n: 31 },
  { name: 'Results expectations', n: 27 },
  { name: 'Routine fit', n: 19 },
  { name: 'Delivery and packaging', n: 8 },
  { name: 'Price', n: 6 },
]

const Kpi = ({ label, value, sub }: { label: string; value: string; sub?: string }) => (
  <Card className="!p-4"><p className="text-xs text-ink-soft">{label}</p><p className="mt-1 font-display text-3xl text-forest-950">{value}</p>{sub && <p className="mt-1 text-xs text-ink-soft">{sub}</p>}</Card>
)

const H = ({ data, color }: { data: { name: string; n: number }[]; color: string }) => (
  <div className="h-56" role="img" aria-label="Horizontal bar chart">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, left: 40, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke="#E9E3D5" />
        <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
        <YAxis type="category" dataKey="name" width={150} tickLine={false} axisLine={false} fontSize={12} />
        <Tooltip cursor={{ fill: '#EDF3EE' }} />
        <Bar dataKey="n" fill={color} radius={[0, 5, 5, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </div>
)

export default function Insights() {
  const { state } = useApp()
  const a = adherence(state, 14)
  const sb = skipBreakdown(state.logs)
  const topSlot = sb.slots.morning === 0 && sb.slots.evening === 0 ? 'No skips yet' : sb.slots.evening >= sb.slots.morning ? 'Evening' : 'Morning'
  const own: Record<string, number> = {}
  state.feedback.forEach((f) => f.difficulties.forEach((d) => (own[d] = (own[d] ?? 0) + 1)))
  const ownData = FRICTIONS.filter((f) => own[f]).map((f) => ({ name: f, n: own[f] }))
  const avgSat = state.feedback.length ? (state.feedback.reduce((s, f) => s + f.satisfaction, 0) / state.feedback.length).toFixed(1) : 'n/a'

  return (
    <div className="space-y-8">
      <PageHead title="Customer Experience Insights" sub="What a brand team could see once routine logs and feedback are aggregated across many customers." />

      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-3"><h2 className="text-xl text-forest-950">A. Illustrative brand-side view</h2><DemoTag /></div>
        <Notice tone="clay">The numbers in this section were written by hand to show the layout. They are not Man Matters data, not customer research, and not results from this app.</Notice>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <Kpi label="Routine completion rate" value="64%" sub="Illustrative" />
          <Kpi label="Most skipped routine" value="Evening" sub="Illustrative" />
          <Kpi label="Top reported friction" value="Is it working?" sub="Illustrative" />
          <Kpi label="Active in last 7 days" value="41%" sub="Illustrative" />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card><h3 className="text-lg text-forest-950">Commonly reported friction</h3><p className="mb-2 text-xs text-ink-soft">Illustrative counts</p><H data={DEMO_FRICTION} color="#B0714A" /></Card>
          <Card><h3 className="text-lg text-forest-950">Customer feedback categories</h3><p className="mb-2 text-xs text-ink-soft">Illustrative counts</p><H data={DEMO_FEEDBACK} color="#3B6F56" /></Card>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center gap-3"><h2 className="text-xl text-forest-950">B. From your own activity on this device</h2><Tag>Live from your logs</Tag></div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <Kpi label="Completion, last 14 days" value={a.total ? `${a.pct}%` : 'n/a'} sub={`${a.done} of ${a.total} steps`} />
          <Kpi label="Most skipped slot" value={topSlot} />
          <Kpi label="Products in routine" value={String(state.products.length)} />
          <Kpi label="Average satisfaction" value={avgSat} sub={`${state.feedback.length} feedback item(s)`} />
        </div>
        <Card>
          <h3 className="text-lg text-forest-950">Friction you reported</h3>
          {ownData.length === 0 ? <p className="mt-2 text-sm text-ink-soft">Submit feedback and pick what was difficult to see your own breakdown here.</p> : <H data={ownData} color="#B0714A" />}
        </Card>
      </section>

      <section>
        <h2 className="mb-3 text-xl text-forest-950">C. How these insights could help Man Matters</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {[
            ['Post-purchase engagement', 'Shows how many customers still engage after the first purchase, and which step they drop at.'],
            ['Customer experience', 'Turns vague complaints into categories (for example "unsure whether it is working") that a team can fix.'],
            ['Product education', 'Frequent "unsure how to use it" signals point to which content, labels or onboarding need work.'],
            ['Routine adherence', 'Skip reasons by time of day separate forgetting from real fit problems, so reminders target the right cause.'],
            ['Customer retention', 'Earlier visibility of customers who are slipping gives support a reason to reach out. Whether this lifts retention would need a pilot to test.'],
          ].map(([t, d]) => <Card key={t} className="!p-4"><p className="font-display text-lg text-forest-950">{t}</p><p className="mt-1 text-sm text-ink-soft">{d}</p></Card>)}
        </div>
      </section>
    </div>
  )
}
