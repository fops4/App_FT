import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout    from './layouts/Layout'
import Login     from './pages/Login'
import Dashboard from './pages/Dashboard'
import Ventes    from './pages/Ventes'
import Achats    from './pages/Achats'
import Stock     from './pages/Stock'

// Route protégée — redirige vers /login si non connecté
function PrivateRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}

function AppRoutes() {
  const { user } = useAuth()

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <Login />}
      />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout><Dashboard /></Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/ventes"
        element={
          <PrivateRoute>
            <Layout><Ventes /></Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/achats"
        element={
          <PrivateRoute>
            <Layout><Achats /></Layout>
          </PrivateRoute>
        }
      />
      <Route
        path="/stock"
        element={
          <PrivateRoute>
            <Layout><Stock /></Layout>
          </PrivateRoute>
        }
      />
      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
