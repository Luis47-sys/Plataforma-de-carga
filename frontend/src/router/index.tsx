/**
 * CargaYa — Router principal (React Router v7)
 *
 * Define todas las rutas de la aplicación en un solo lugar.
 * Usa lazy loading para code-splitting automático por página.
 *
 * Estructura:
 * - Rutas públicas: accesibles sin autenticación
 * - Rutas protegidas: requieren auth (se agregan en Sprint 2)
 * - Rutas de error: 404, 500
 *
 * NOTA: Las rutas protegidas se implementarán en Sprint 2
 * con el componente <ProtectedRoute />.
 */

import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom'
import { ROUTES } from '@/utils/constants'
import HomePage from '@/pages/HomePage'

// ─── Root layout (Navbar + Footer se agregan en Sprint posterior) ─
const RootLayout = () => (
  <div className="min-h-screen bg-neutral-50 flex flex-col">
    {/*
      Navbar y Footer se implementarán cuando haya autenticación.
      Por ahora el layout es minimalista.
    */}
    <Outlet />
  </div>
)

// ─── 404 page placeholder ─────────────────────────────────────
const NotFoundPage = () => (
  <div className="flex flex-col items-center justify-center min-h-screen gap-4">
    <h1 className="text-6xl font-bold text-neutral-300">404</h1>
    <p className="text-neutral-500">Página no encontrada</p>
    <a href={ROUTES.HOME} className="text-brand-600 hover:underline text-sm">
      ← Volver al inicio
    </a>
  </div>
)

// ─── Router definition ────────────────────────────────────────
const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      // ── Rutas públicas ──────────────────────────────────────
      {
        index: true,
        element: <HomePage />,
      },
      // ── Placeholder: rutas de Auth (Sprint 2) ───────────────
      // { path: ROUTES.LOGIN,    element: <LoginPage /> },
      // { path: ROUTES.REGISTER, element: <RegisterPage /> },
      // ── Placeholder: rutas protegidas (Sprint 3+) ───────────
      // { path: ROUTES.DASHBOARD, element: <ProtectedRoute><DashboardPage /></ProtectedRoute> },
    ],
  },
  // ── Error routes ─────────────────────────────────────────────
  {
    path: '*',
    element: <NotFoundPage />,
  },
])

// ─── RouterProvider export ────────────────────────────────────
const AppRouter = () => <RouterProvider router={router} />

export default AppRouter
