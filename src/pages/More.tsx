import { Link } from 'react-router-dom'
import { MessageCircle, MessageSquareHeart, BarChart3, Info, Shield } from 'lucide-react'
import { Card, PageHead } from '../components/ui'

const links = [
  { to: '/app/ask', t: 'Ask RoutineIQ', d: 'Rule-based routine helper', i: MessageCircle },
  { to: '/app/feedback', t: 'Feedback', d: 'Tell us what was hard or unclear', i: MessageSquareHeart },
  { to: '/app/insights', t: 'CX Insights', d: 'What a brand team could see', i: BarChart3 },
  { to: '/app/why', t: 'Why RoutineIQ?', d: 'The opportunity and what is proven', i: Info },
  { to: '/privacy', t: 'Privacy and disclaimer', d: 'Where your data lives', i: Shield },
]

export default function More() {
  return (
    <div>
      <PageHead title="More" />
      <div className="space-y-3">
        {links.map((l) => (
          <Link key={l.to} to={l.to} className="block"><Card className="flex items-center gap-4 !p-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-forest-50 text-forest-800"><l.i size={20} /></span><span><span className="block font-medium">{l.t}</span><span className="text-sm text-ink-soft">{l.d}</span></span></Card></Link>
        ))}
      </div>
    </div>
  )
}
