import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from './api/queryClient'
import { useAuthStore } from './store/authStore'
import AppLayout from './components/AppLayout'
import LoginScreen from './screens/LoginScreen'
import DailyLogScreen from './screens/DailyLogScreen'
import HistoryScreen from './screens/HistoryScreen'
import PresetsScreen from './screens/PresetsScreen'
import GoalsScreen from './screens/GoalsScreen'

function AuthGuard({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.token)
  if (!token) return <Navigate to="/login" replace />
  return <>{children}</>
}

function AppRoutes() {
  const token = useAuthStore((s) => s.token)

  return (
    <Routes>
      <Route
        path="/login"
        element={token ? <Navigate to="/" replace /> : <LoginScreen />}
      />
      <Route
        element={
          <AuthGuard>
            <AppLayout />
          </AuthGuard>
        }
      >
        <Route path="/" element={<DailyLogScreen />} />
        <Route path="/history" element={<HistoryScreen />} />
        <Route path="/presets" element={<PresetsScreen />} />
        <Route path="/goals" element={<GoalsScreen />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  )
}
