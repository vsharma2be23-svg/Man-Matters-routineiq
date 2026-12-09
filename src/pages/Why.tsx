import { Card, PageHead, Notice, Tag } from '../components/ui'
import Journey from '../components/Journey'

export default function Why() {
  return (
    <div className="space-y-8">
      <PageHead title="Why RoutineIQ?" sub="How the research opportunity connects to what this prototype does, and what is and is not proven." />

      <Card>
        <h2 className="text-xl text-forest-950">The opportunity</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">A purchase is the end of the funnel for most digital products, but for personal care the outcome depends on what happens afterwards: using the right product, in the right way, consistently, for long enough, and being able to tell how it is going. Everything before checkout is well served. The weeks after it are mostly left to the customer.</p>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center gap-3"><h2 className="text-xl text-forest-950">What the research shows so far</h2><Tag tone="clay">Early screening, small sample</Tag></div>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">The initial form screening had 4 eligible Man Matters users, all aged 18 to 24 (1 further respondent had not used a product and was excluded). Of those 4: 1 was still using products regularly, 2 were using them on and off, and 1 had stopped. They had bought through the brand website or app, Amazon and an offline pharmacy.</p>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">This is a tiny screening sample, not a statistically representative finding, and the screening form contained no questions about why people stopped or skipped.</p>
        <Notice tone="clay"><span className="block">Interview findings are pending. The friction areas below are hypotheses to test, not confirmed customer statements. RoutineIQ is built so that real customers can state their own difficulty and the product records it, instead of assuming it.</span></Notice>
      </Card>

      <div>
        <h2 className="mb-3 text-xl text-forest-950">Hypotheses and the feature behind each</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {[
            ['Staying consistent is hard', 'Routine builder with reminders, a daily tracker, skip reasons, streaks, and suggestions that respond to the reason a step was skipped.'],
            ['Customers may be unsure how and how often to use a product', 'Instructions from the customer\'s own pack are kept next to each step, with a clear slot for verified brand content in a real integration.'],
            ['Unclear when results would show, and whether a product is working', 'Progress journal with notes, ratings and dated photos, and consistency charts. No efficacy claims.'],
            ['Several products in one routine are hard to manage', 'Morning and evening blocks, per-weekday scheduling, and an assistant that helps organise them.'],
            ['Little personalised support after purchase', 'Onboarding that records the customer\'s own biggest difficulty, and a rule-based helper that uses their saved routine.'],
            ['Brands may not see where customers struggle', 'Feedback with structured friction categories, and a brand-side Customer Experience Insights view.'],
          ].map(([h, f]) => (
            <Card key={h} className="!p-4"><Tag tone="sand">Hypothesis to validate</Tag><p className="mt-2 font-display text-lg text-forest-950">{h}</p><p className="mt-1 text-sm text-ink-soft">{f}</p></Card>
          ))}
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-xl text-forest-950">The journey RoutineIQ covers</h2>
        <Journey />
      </div>

      <Card>
        <h2 className="text-xl text-forest-950">How a pilot could measure it</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-ink-soft">
          <li>Randomly offer RoutineIQ to half of new customers of one product line, and compare against the other half.</li>
          <li>Routine completion rate and day-7 and day-30 active use inside the app.</li>
          <li>Repeat purchase rate and time to reorder, versus the comparison group.</li>
          <li>Share of customers who stop within 60 days, versus the comparison group.</li>
          <li>Count of &quot;how do I use this&quot; support contacts per 100 orders.</li>
          <li>Feedback volume and the share of feedback that names a specific, fixable friction.</li>
        </ul>
        <p className="mt-3 text-xs text-ink-soft">No results are claimed. The prototype has not been used by real customers.</p>
      </Card>

      <Card>
        <h2 className="text-xl text-forest-950">What is real and what is simulated</h2>
        <div className="mt-3 grid gap-4 text-sm md:grid-cols-2">
          <div><p className="font-medium text-forest-900">Working in this prototype</p><ul className="mt-1 list-disc space-y-1 pl-5 text-ink-soft"><li>Onboarding, routine builder, tracker, journal, feedback, all saved in the browser</li><li>Charts computed from your own logs</li><li>Skip-reason suggestions (transparent rules)</li><li>In-app reminders, optional browser notifications while the tab is open</li></ul></div>
          <div><p className="font-medium text-forest-900">Simulated or not connected</p><ul className="mt-1 list-disc space-y-1 pl-5 text-ink-soft"><li>No AI model: the assistant is rule-based</li><li>No server or accounts: data never leaves the device</li><li>No Man Matters product catalogue, order history or verified instructions</li><li>No push, SMS or WhatsApp reminders when the app is closed</li><li>Section A of CX Insights uses invented, labelled numbers</li></ul></div>
        </div>
      </Card>
    </div>
  )
}
