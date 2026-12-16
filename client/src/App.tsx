import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { GuestOnly, RequireAuth } from '@/components/auth/auth-provider'
import Page from './pages/page'

/**
 * The auth window and the owner queue are rare visits next to browsing, so
 * their code loads on demand instead of weighing down the first paint of
 * the catalogue. The shell (`Page`) stays eager: it is the landing surface.
 */
const AdminPage = lazy(() => import('@/pages/admin/admin-page').then((module) => ({ default: module.AdminPage })))
const AuthPage = lazy(() => import('@/pages/auth/auth-page'))
const ForgotPasswordPage = lazy(() => import('@/pages/auth/forgot-password'))
const ResetPasswordPage = lazy(() => import('@/pages/auth/reset-password'))

function RouteFallback() {
  return <main aria-busy="true" aria-label="Loading">
    <div className="catalog-skeleton-preview" />
  </main>
}

/**
 * Browsing is public: the catalogue, its shelves and the search never ask for
 * an account. Only the auth pages sit outside the shell, and a visitor who
 * clicks a favourite, a moodboard or submit is asked to sign in from there.
 *
 * Sign-in and sign-up are the same page with a different form. Both routes name
 * that one component, so switching between them updates the window in place and
 * it can settle into its new height instead of remounting at it.
 */
export default function App() {
  return <Routes>
    <Route path="/sign-in" element={<GuestOnly><Suspense fallback={<RouteFallback />}><AuthPage mode="sign-in" /></Suspense></GuestOnly>} />
    <Route path="/sign-up" element={<GuestOnly><Suspense fallback={<RouteFallback />}><AuthPage mode="sign-up" /></Suspense></GuestOnly>} />
    <Route path="/forgot-password" element={<GuestOnly><Suspense fallback={<RouteFallback />}><ForgotPasswordPage /></Suspense></GuestOnly>} />
    <Route path="/reset-password" element={<GuestOnly><Suspense fallback={<RouteFallback />}><ResetPasswordPage /></Suspense></GuestOnly>} />
    <Route path="/admin" element={<RequireAuth><Suspense fallback={<RouteFallback />}><AdminPage /></Suspense></RequireAuth>} />
    <Route path="/*" element={<Page />} />
  </Routes>
}
