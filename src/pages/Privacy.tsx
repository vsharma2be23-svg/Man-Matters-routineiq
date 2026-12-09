import { Link } from 'react-router-dom'
import { Logo } from '../components/ui'

export default function Privacy() {
  return (
    <div className="min-h-screen bg-paper">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-5"><Link to="/"><Logo /></Link><Link to="/" className="text-sm underline">Back</Link></header>
      <main className="mx-auto max-w-3xl space-y-8 px-5 pb-16">
        <h1 className="text-3xl text-forest-950">Privacy, support and disclaimer</h1>
        <section id="privacy"><h2 className="text-xl text-forest-950">Privacy</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">This prototype has no server and no account system. Everything you enter (profile, products, logs, journal notes, photos, feedback, chat) is stored only in this browser on this device using local storage. Nothing is sent anywhere. Clearing your browser data, or using &quot;Clear demo data&quot; or &quot;Reset&quot;, removes it. Photos are resized and stored locally, and are never uploaded. A production version would need consent, encryption, a privacy policy and a data retention plan before handling any customer data.</p></section>
        <section id="support"><h2 className="text-xl text-forest-950">Support</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">RoutineIQ is an independent concept and has no support team. For product, order or health questions, please use the official Man Matters channels or speak to a qualified healthcare professional.</p></section>
        <section id="disclaimer"><h2 className="text-xl text-forest-950">Disclaimer</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">RoutineIQ was created by an applicant to the Mosaic Wellness Fellowship Builder Challenge as an independent concept. It is not an official product of, and is not affiliated with or endorsed by, Man Matters or Mosaic Wellness. It does not provide medical advice, diagnosis or treatment, and does not make claims about product efficacy. Product instructions in the app are only what you type from your own packaging. Photos and notes are personal records and are not evidence of clinical results. If you experience irritation or anything unusual, stop using the product and consult a doctor or the brand support team.</p></section>
      </main>
    </div>
  )
}
