import './style.css'
import { Routes, Route } from 'react-router-dom'
import { HoldingPage } from './pages/HoldingPage'
import { JoinTeamPage } from './pages/JoinTeamPage'

export function App() {
  return (
    <Routes>
      <Route path="/" element={<HoldingPage />} />
      <Route path="/join" element={<JoinTeamPage />} />
    </Routes>
  )
}
