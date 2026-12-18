import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import BusinessDetailPage from './pages/BusinessDetailPage'
import BusinessFormPage from './pages/BusinessFormPage'
import BusinessListPage from './pages/BusinessListPage'
import DashboardPage from './pages/DashboardPage'
import KeuanganDetailPage from './pages/KeuanganDetailPage'
import KeuanganFormPage from './pages/KeuanganFormPage'
import KeuanganListPage from './pages/KeuanganListPage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import RegisterPage from './pages/RegisterPage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<DashboardPage />} />
        <Route path="/businesses" element={<BusinessListPage />} />
        <Route path="/businesses/new" element={<BusinessFormPage />} />
        <Route path="/businesses/:id" element={<BusinessDetailPage />} />
        <Route path="/businesses/:id/edit" element={<BusinessFormPage />} />
        <Route path="/keuangan" element={<KeuanganListPage />} />
        <Route path="/keuangan/new" element={<KeuanganFormPage />} />
        <Route path="/keuangan/:id" element={<KeuanganDetailPage />} />
        <Route path="/keuangan/:id/edit" element={<KeuanganFormPage />} />
      </Route>

      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
