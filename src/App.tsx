import { Navigate, Route, Routes } from 'react-router-dom'
import { MyWork } from './pages/MyWork'
import { Board } from './pages/Board'
import { Pursuits } from './pages/Pursuits'
import { PursuitDetails } from './pages/PursuitDetails'
import { MyWorkOwner } from './pages/MyWorkOwner'
import { IntakeForm } from './pages/IntakeForm'
import { useRole } from './role'
import { Metrics } from './pages/Metrics'
import { DrpLayout } from './drp/DrpLayout'
import { Dashboard } from './drp/pages/Dashboard'
import { PursuitsList } from './drp/pages/PursuitsList'
import { Account } from './drp/pages/Account'
import { WfoLayout } from './wfo/WfoLayout'
import { Dashboard as WfoDashboard } from './wfo/pages/Dashboard'
import { PursuitsList as WfoPursuits } from './wfo/pages/PursuitsList'

export default function App() {
  const [role] = useRole()
  const owner = role === 'Pursuit Owner' // Figma "POC" views (57:13878)
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/my-work" replace />} />
      <Route path="/my-work" element={owner ? <MyWorkOwner /> : <MyWork />} />
      <Route path="/board" element={<Board />} />
      <Route path="/pursuits" element={owner ? <Pursuits key="intake" variant="intake" /> : <Pursuits key="pursuits" />} />
      <Route path="/pursuits/:id" element={<PursuitDetails />} />
      <Route path="/pursuits/:id/intake" element={<IntakeForm />} />
      <Route path="/metrics" element={<Metrics />} />
      <Route path="/reports" element={<Navigate to="/metrics" replace />} />
      <Route path="/documents" element={<Navigate to="/my-work" replace />} />
      {/* Data / Settings are disabled in the sidebar until there is content */}
      <Route path="/data" element={<Navigate to="/my-work" replace />} />
      <Route path="/settings" element={<Navigate to="/my-work" replace />} />
      {/* Deal Review Platform (Figma 70:22197) — opened from the header app switcher */}
      <Route path="/drp" element={<DrpLayout />}>
        <Route index element={<Navigate to="dashboard/pipeline-overview" replace />} />
        <Route path="dashboard" element={<Navigate to="pipeline-overview" replace />} />
        <Route path="dashboard/:tab" element={<Dashboard />} />
        <Route path="pursuits" element={<PursuitsList />} />
        <Route path="pursuits/:id" element={<Account />} />
        <Route path="pursuits/:id/:tab" element={<Account />} />
        <Route path="*" element={<Navigate to="/drp" replace />} />
      </Route>
      {/* Workforce Optimization (Figma 77:32885) — opened from the header app switcher */}
      <Route path="/wfo" element={<WfoLayout />}>
        <Route index element={<Navigate to="dashboard/resources-utilization" replace />} />
        <Route path="dashboard" element={<Navigate to="resources-utilization" replace />} />
        <Route path="dashboard/:tab" element={<WfoDashboard />} />
        <Route path="pursuits" element={<WfoPursuits />} />
        <Route path="pursuits/:tab" element={<WfoPursuits />} />
        <Route path="*" element={<Navigate to="/wfo" replace />} />
      </Route>
      <Route path="*" element={<Navigate to="/my-work" replace />} />
    </Routes>
  )
}
