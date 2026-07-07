/**
 * CargaYa — Router principal (React Router v7)
 *
 * Sprint 4: Módulo de cargas para empresa.
 *
 * Estructura:
 * - / (RootLayout + Navbar): rutas públicas
 * - /dashboard/* (DashboardLayout): rutas privadas por rol
 * - *: 404
 */

import { createBrowserRouter, RouterProvider, Outlet, Navigate } from 'react-router-dom'
import { ROUTES } from '@/utils/constants'
import { Navbar, DashboardLayout } from '@/components/layout'
import ProtectedRoute from '@/components/router/ProtectedRoute'
import { useAuthStore } from '@/store/authStore'

// Páginas públicas
import HomePage     from '@/pages/HomePage'
import LoginPage    from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'

// Páginas del dashboard — Sprint 3
import EmpresaDashboard       from '@/pages/dashboard/EmpresaDashboard'
import TransportistaDashboard from '@/pages/dashboard/TransportistaDashboard'
import AdminDashboard         from '@/pages/dashboard/AdminDashboard'
import PerfilPage             from '@/pages/dashboard/PerfilPage'

// Páginas del dashboard — Sprint 4 (cargas)
import MisCargasPage    from '@/pages/dashboard/MisCargasPage'
import NuevaCargaPage   from '@/pages/dashboard/NuevaCargaPage'
import EditarCargaPage  from '@/pages/dashboard/EditarCargaPage'

// ─── Root layout público (con Navbar) ─────────────────────────
const RootLayout = () => (
  <div className="min-h-screen bg-neutral-50 flex flex-col">
    <Navbar />
    <main className="flex-1">
      <Outlet />
    </main>
  </div>
)

// ─── Dashboard layout protegido ───────────────────────────────
const ProtectedDashboardLayout = () => (
  <ProtectedRoute>
    <DashboardLayout />
  </ProtectedRoute>
)

// ─── Redirección inteligente /dashboard → por rol ─────────────
const ROLE_DASHBOARD: Record<string, string> = {
  empresa:       ROUTES.DASHBOARD_EMPRESA,
  transportista: ROUTES.DASHBOARD_TRANSPORTISTA,
  admin:         ROUTES.DASHBOARD_ADMIN,
}

const DashboardRedirect = () => {
  const user = useAuthStore((s) => s.user)
  if (!user) return <Navigate to={ROUTES.LOGIN} replace />
  return <Navigate to={ROLE_DASHBOARD[user.role] ?? ROUTES.HOME} replace />
}

// ─── 404 ──────────────────────────────────────────────────────
const NotFoundPage = () => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
    <h1 className="text-6xl font-bold text-neutral-200">404</h1>
    <p className="text-neutral-500">Página no encontrada</p>
    <a href={ROUTES.HOME} className="text-brand-600 hover:underline text-sm">
      ← Volver al inicio
    </a>
  </div>
)

// ─── Router ───────────────────────────────────────────────────
const router = createBrowserRouter([
  // ── Rutas públicas ────────────────────────────────────────────
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true,           element: <HomePage /> },
      { path: ROUTES.LOGIN,    element: <LoginPage /> },
      { path: ROUTES.REGISTER, element: <RegisterPage /> },
    ],
  },

  // ── Rutas privadas (Dashboard) ────────────────────────────────
  {
    path: ROUTES.DASHBOARD,
    element: <ProtectedDashboardLayout />,
    children: [
      // /dashboard → redirige según rol
      { index: true, element: <DashboardRedirect /> },

      // ── Dashboards por rol (Sprint 3) ────────────────────────
      { path: 'empresa',       element: <ProtectedRoute requiredRole="empresa"><EmpresaDashboard /></ProtectedRoute> },
      { path: 'transportista', element: <ProtectedRoute requiredRole="transportista"><TransportistaDashboard /></ProtectedRoute> },
      { path: 'admin',         element: <ProtectedRoute requiredRole="admin"><AdminDashboard /></ProtectedRoute> },

      // ── Perfil compartido ────────────────────────────────────
      { path: 'perfil', element: <PerfilPage /> },

      // ── Módulo de Cargas (Sprint 4 — solo empresa) ───────────
      {
        path: 'cargas',
        element: <ProtectedRoute requiredRole="empresa"><Outlet /></ProtectedRoute>,
        children: [
          { index: true,               element: <MisCargasPage /> },
          { path: 'nueva',             element: <NuevaCargaPage /> },
          { path: ':id/editar',        element: <EditarCargaPage /> },
        ],
      },
    ],
  },

  // ── 404 ───────────────────────────────────────────────────────
  { path: '*', element: <NotFoundPage /> },
])

const AppRouter = () => <RouterProvider router={router} />

export default AppRouter
