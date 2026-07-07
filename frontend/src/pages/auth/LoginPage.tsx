/**
 * CargaYa — Página de Login
 *
 * Formulario de inicio de sesión con:
 * - Email y contraseña
 * - Manejo de errores inline
 * - Redirección post-login
 * - Link a registro
 */

import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ROUTES } from '@/utils/constants'
import { useAuthStore } from '@/store/authStore'
import { Input, Button, Alert } from '@/components/common'

const EyeIcon = ({ open }: { open: boolean }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {open
      ? <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
      : <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></>
    }
  </svg>
)

const MailIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
  </svg>
)

const LockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
)

interface FormData {
  email: string
  password: string
}

interface FormErrors {
  email?: string
  password?: string
}

const LoginPage: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isLoading, error, clearError } = useAuthStore()

  const from = (location.state as { from?: Location })?.from?.pathname ?? ROUTES.HOME

  const [form, setForm] = useState<FormData>({ email: '', password: '' })
  const [errors, setErrors] = useState<FormErrors>({})
  const [showPassword, setShowPassword] = useState(false)

  const validate = (): boolean => {
    const errs: FormErrors = {}
    if (!form.email) errs.email = 'El correo es requerido.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Ingresa un correo válido.'
    if (!form.password) errs.password = 'La contraseña es requerida.'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setForm((p) => ({ ...p, [name]: value }))
    if (errors[name as keyof FormErrors]) {
      setErrors((p) => ({ ...p, [name]: undefined }))
    }
    if (error) clearError()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    try {
      await login({ email: form.email, password: form.password })
      navigate(from, { replace: true })
    } catch {
      // El error queda en el store
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-blue-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-neutral-100 overflow-hidden">

          {/* Header */}
          <div className="bg-gradient-to-r from-brand-600 to-brand-500 px-8 py-7">
            <div className="flex items-center gap-3 mb-1">
              <span className="text-white text-2xl">🚛</span>
              <span className="text-white font-display text-2xl font-bold">CargaYa</span>
            </div>
            <p className="text-brand-100 text-sm">Plataforma de logística colaborativa</p>
          </div>

          {/* Form */}
          <div className="px-8 py-8">
            <h1 className="text-xl font-bold text-neutral-800 mb-1">Bienvenido de nuevo</h1>
            <p className="text-sm text-neutral-500 mb-6">
              ¿No tienes cuenta?{' '}
              <Link to={ROUTES.REGISTER} className="text-brand-600 hover:underline font-medium">
                Regístrate gratis
              </Link>
            </p>

            {/* Error global */}
            {error && (
              <Alert variant="error" onClose={clearError} className="mb-5">
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <Input
                id="login-email"
                label="Correo electrónico"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                error={errors.email}
                placeholder="tu@correo.com"
                autoComplete="email"
                leftIcon={<MailIcon />}
                required
              />

              <Input
                id="login-password"
                label="Contraseña"
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={handleChange}
                error={errors.password}
                placeholder="••••••••"
                autoComplete="current-password"
                leftIcon={<LockIcon />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="text-neutral-400 hover:text-neutral-600 transition-colors"
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  >
                    <EyeIcon open={showPassword} />
                  </button>
                }
                required
              />

              <Button
                id="login-submit"
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                isLoading={isLoading}
                disabled={isLoading}
                className="mt-2"
              >
                Iniciar sesión
              </Button>
            </form>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-neutral-400 mt-5">
          © {new Date().getFullYear()} CargaYa — Reduciendo viajes vacíos
        </p>
      </div>
    </div>
  )
}

export default LoginPage
