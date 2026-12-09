import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { AppProvider, useApp } from './store'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import Routine from './pages/Routine'
import Tracker from './pages/Tracker'
import Journal from './pages/Journal'
import Ask from './pages/Ask'
import Feedback from './pages/Feedback'
import Insights from './pages/Insights'
import Why from './pages/Why'
import More from './pages/More'
import Privacy from './pages/Privacy'

function Guard({ children }: { children: ReactNode }) {
  const { state } = useApp()
  if (!state.profile.onboarded && !state.demo) return <Navigate to="/start" replace />
  return <>{children}</>
}

function ScrollTop() {
  const { pathname, hash } = useLocation()
  if (typeof window !== 'undefined' && !hash) window.scrollTo(0, 0)
  void pathname
  return null
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <ScrollTop />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/start" element={<Onboarding />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/app" element={<Guard><Layout /></Guard>}>
            <Route index element={<Dashboard />} />
            <Route path="routine" element={<Routine />} />
            <Route path="tracker" element={<Tracker />} />
            <Route path="journal" element={<Journal />} />
            <Route path="ask" element={<Ask />} />
            <Route path="feedback" element={<Feedback />} />
            <Route path="insights" element={<Insights />} />
            <Route path="why" element={<Why />} />
            <Route path="more" element={<More />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </AppProvider>
  )
}
