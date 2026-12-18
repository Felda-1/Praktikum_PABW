import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import LoadingState from './components/LoadingState'
import ProtectedRoute from './components/ProtectedRoute'
import BookDetailPage from './pages/BookDetailPage'
import BookFormPage from './pages/BookFormPage'
import BooksPage from './pages/BooksPage'
import LoanDetailPage from './pages/LoanDetailPage'
import LoansPage from './pages/LoansPage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import RegisterPage from './pages/RegisterPage'

function GuestOnly({ children }) {
  const { loading, isAuthenticated } = useAuth()
  const location = useLocation()
  if (loading) return <LoadingState label="Memeriksa sesi pengguna..." />
  if (isAuthenticated) {
    const from = location.state?.from
    const target = from ? `${from.pathname || ''}${from.search || ''}` : '/'
    return <Navigate to={target || '/'} replace />
  }
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<BooksPage />} />
            <Route path="/books/:id" element={<BookDetailPage />} />
            <Route
              path="/books/new"
              element={
                <ProtectedRoute>
                  <BookFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/books/:id/edit"
              element={
                <ProtectedRoute>
                  <BookFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/loans"
              element={
                <ProtectedRoute>
                  <LoansPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/loans/:id"
              element={
                <ProtectedRoute>
                  <LoanDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/login"
              element={
                <GuestOnly>
                  <LoginPage />
                </GuestOnly>
              }
            />
            <Route
              path="/register"
              element={
                <GuestOnly>
                  <RegisterPage />
                </GuestOnly>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
