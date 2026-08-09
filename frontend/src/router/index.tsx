/**
 * CargaYa — Router principal (React Router v7)
 *
 * Sprint 5: Módulo Transportista (vehículos, rutas, historial, editar perfil).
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

// Páginas del dashboard — Sprint 4 (cargas empresa)
import MisCargasPage   from '@/pages/dashboard/MisCargasPage'
import NuevaCargaPage  from '@/pages/dashboard/NuevaCargaPage'
import EditarCargaPage from '@/pages/dashboard/EditarCargaPage'

// Páginas del dashboard — Sprint 5 (transportista)
import MiVehiculoPage    from '@/pages/dashboard/MiVehiculoPage'
import MisRutasPage      from '@/pages/dashboard/MisRutasPage'
import NuevaRutaPage     from '@/pages/dashboard/NuevaRutaPage'
import EditarRutaPage    from '@/pages/dashboard/EditarRutaPage'
import HistorialPage     from '@/pages/dashboard/HistorialPage'
import EditarPerfilPage  from '@/pages/dashboard/EditarPerfilPage'

// Páginas del dashboard — Sprint 6 (marketplace)
import MarketplacePage   from '@/pages/dashboard/MarketplacePage'
import TransportistasPage from '@/pages/dashboard/TransportistasPage'

// Páginas del dashboard — Sprint 7 (postulaciones — transportista)
import MisOfertasPage    from '@/pages/dashboard/MisOfertasPage'

// Páginas del dashboard — Sprint 10 (viajes y seguimiento)
import ViajesPage        from '@/pages/dashboard/ViajesPage'
import ViajeDetailPage   from '@/pages/dashboard/ViajeDetailPage'

// Páginas del dashboard — Sprint 11 (chat privado)
import ChatPage         from '@/pages/dashboard/ChatPage'

// Páginas del dashboard — Sprint 12 (dashboard ejecutivo)
import DashboardEjecutivoPage from '@/pages/dashboard/DashboardEjecutivoPage'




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

      // ── Perfil compartido ────────────────────────
      { path: 'perfil',        element: <PerfilPage /> },
      { path: 'editar-perfil', element: <EditarPerfilPage /> },

      // ── Módulo de Cargas (Sprint 4 — solo empresa) ───────
      {
        path: 'cargas',
        element: <ProtectedRoute requiredRole="empresa"><Outlet /></ProtectedRoute>,
        children: [
          { index: true,        element: <MisCargasPage /> },
          { path: 'nueva',      element: <NuevaCargaPage /> },
          { path: ':id/editar', element: <EditarCargaPage /> },
        ],
      },

      // ── Módulo Transportista (Sprint 5) ───────────────
      {
        path: 'vehiculos',
        element: <ProtectedRoute requiredRole="transportista"><MiVehiculoPage /></ProtectedRoute>,
      },
      {
        path: 'rutas',
        element: <ProtectedRoute requiredRole="transportista"><Outlet /></ProtectedRoute>,
        children: [
          { index: true,        element: <MisRutasPage /> },
          { path: 'nueva',      element: <NuevaRutaPage /> },
          { path: ':id/editar', element: <EditarRutaPage /> },
        ],
      },
      {
        path: 'historial',
        element: <ProtectedRoute requiredRole="transportista"><HistorialPage /></ProtectedRoute>,
      },
      {
        path: 'marketplace',
        element: <ProtectedRoute requiredRole="transportista"><MarketplacePage /></ProtectedRoute>,
      },
      {
        path: 'transportistas',
        element: <ProtectedRoute requiredRole="empresa"><TransportistasPage /></ProtectedRoute>,
      },
      {
        path: 'ofertas',
        element: <ProtectedRoute requiredRole="transportista"><MisOfertasPage /></ProtectedRoute>,
      },
      // ── Módulo Viajes (Sprint 10 — transportista y empresa) ──
      {
        path: 'viajes',
        children: [
          { index: true, element: <ViajesPage /> },
          { path: ':id', element: <ViajeDetailPage /> },
        ],
      },
      // ── Módulo Chat (Sprint 11 — transportista y empresa) ───
      {
        path: 'chat',
        children: [
          { index: true, element: <ChatPage /> },
          { path: ':conversacionId', element: <ChatPage /> },
        ],
      },
      // ── Dashboard Ejecutivo (Sprint 12 — Final MVP, solo admin) ──
      {
        path: 'ejecutivo',
        element: <ProtectedRoute requiredRole="admin"><DashboardEjecutivoPage /></ProtectedRoute>,
      },
    ],
  },




  // ── 404 ───────────────────────────────────────────────────────
  { path: '*', element: <NotFoundPage /> },
])

const AppRouter = () => <RouterProvider router={router} />

export default AppRouter
