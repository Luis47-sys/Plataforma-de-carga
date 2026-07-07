/**
 * CargaYa — Router principal (React Router v7)
 *
 * Sprint 2: Rutas de autenticación activadas.
 * Layout raíz con Navbar.
 *
 * Estructura:
 * - Rutas públicas: Home, Login, Register
 * - Rutas protegidas: requieren autenticación (Sprint 3+)
 * - Rutas de error: 404
 */

import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom'
import { ROUTES } from '@/utils/constants'
import { Navbar } from '@/components/layout'
import HomePage from '@/pages/HomePage'
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'

// ─── Root layout con Navbar ───────────────────────────────────
const RootLayout = () => (
  <div className="min-h-screen bg-neutral-50 flex flex-col">
    <Navbar />
    <main className="flex-1">
      <Outlet />
    </main>
  </div>
)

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
  {
    path: '/',
    element: <RootLayout />,
    children: [
      // ── Rutas públicas ──────────────────────────────────────
      { index: true,              element: <HomePage /> },
      { path: ROUTES.LOGIN,       element: <LoginPage /> },
      { path: ROUTES.REGISTER,    element: <RegisterPage /> },
      // ── Rutas protegidas (Sprint 3+) ─────────────────────────
      // { path: ROUTES.DASHBOARD, element: <ProtectedRoute><DashboardPage /></ProtectedRoute> },
      // { path: ROUTES.PERFIL,    element: <ProtectedRoute><PerfilPage /></ProtectedRoute> },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])

const AppRouter = () => <RouterProvider router={router} />

export default AppRouter
