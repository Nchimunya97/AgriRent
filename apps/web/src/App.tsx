import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { Landing } from './pages/Landing'
import { SignIn } from './pages/SignIn'
import { Onboarding } from './pages/Onboarding'
import { Search } from './pages/Search'
import { EquipmentDetail } from './pages/EquipmentDetail'
import { MyBookings } from './pages/MyBookings'
import { BookingDetail } from './pages/BookingDetail'
import { AddEquipment } from './pages/AddEquipment'
import { OwnerDashboard } from './pages/OwnerDashboard'
import { AdminPanel } from './pages/AdminPanel'
import { Messages } from './pages/Messages'
import { Notifications } from './pages/Notifications'
import { Profile } from './pages/Profile'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading)
    return (
      <div className="min-h-screen bg-agri-canvas flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-agri-green border-t-transparent rounded-full animate-spin" />
      </div>
    )
  if (!user) return <Navigate to="/signin" replace />
  return <>{children}</>
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/signin" element={<SignIn />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/search" element={<Search />} />
      <Route path="/equipment/:id" element={<EquipmentDetail />} />
      <Route
        path="/bookings"
        element={
          <ProtectedRoute>
            <MyBookings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/bookings/:id"
        element={
          <ProtectedRoute>
            <BookingDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/owner/dashboard"
        element={
          <ProtectedRoute>
            <OwnerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/owner/add-equipment"
        element={
          <ProtectedRoute>
            <AddEquipment />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminPanel />
          </ProtectedRoute>
        }
      />
      <Route
        path="/messages"
        element={
          <ProtectedRoute>
            <Messages />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <Notifications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
