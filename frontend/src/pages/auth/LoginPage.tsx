import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ROUTES } from '@/utils/constants'
import { useAuthStore } from '@/store/authStore'
import { Input, Button, Alert } from '@/components/common'
import { Mail, Lock, Eye, EyeOff, Truck, ArrowRight, ShieldCheck } from 'lucide-react'

const LoginPage: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isLoading, error, clearError } = useAuthStore()

  const from = (location.state as { from?: Location })?.from?.pathname ?? ROUTES.DASHBOARD

  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<Partial<typeof form>>({})
  const [showPassword, setShowPassword] = useState(false)

  const validate = (): boolean => {
    const errs: Partial<typeof form> = {}
    if (!form.email) errs.email = 'El correo es requerido.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Ingresa un correo válido.'
    if (!form.password) errs.password = 'La contraseña es requerida.'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setForm((p) => ({ ...p, [name]: value }))
    if (errors[name as keyof typeof errors]) {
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
      // El error se maneja en el store
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex items-stretch overflow-hidden">
      
      {/* Left Column: Visual Side (Only visible on lg/xl screens) */}
      <div className="hidden lg:flex lg:w-1/2 bg-neutral-950 text-white relative flex-col justify-between p-12 overflow-hidden border-r border-neutral-900">
        
        {/* Decorative Glowing halos */}
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-brand-500/10 blur-[130px] rounded-full pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-64 h-64 bg-emerald-500/5 blur-[100px] rounded-full pointer-events-none" />

        {/* Header Branding */}
        <Link to={ROUTES.HOME} className="flex items-center gap-3 font-extrabold text-2xl text-white self-start relative z-10">
          <span className="p-2 rounded-xl bg-gradient-to-r from-brand-600 to-emerald-600 text-white shadow-md shadow-brand-500/15">
            <Truck className="w-6 h-6" />
          </span>
          <span className="font-display font-black text-2xl tracking-tight">CargaYa</span>
        </Link>

        {/* Core Slogan text */}
        <div className="relative z-10 max-w-lg space-y-6">
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Conectando rutas, <span className="bg-gradient-to-r from-brand-400 to-emerald-300 bg-clip-text text-transparent">maximizando retornos</span>.
          </h2>
          <p className="text-base text-neutral-400 leading-relaxed">
            Inicia sesión para gestionar tus cargas de retorno, coordinar viajes con geolocalización inteligente y consultar tus reportes analíticos de rendimiento.
          </p>
          <div className="flex items-center gap-3 text-sm text-neutral-300">
            <ShieldCheck className="w-5 h-5 text-brand-400" />
            <span>Plataforma certificada con cifrado seguro</span>
          </div>
        </div>

        {/* Footer info */}
        <div className="relative z-10 flex items-center justify-between text-xs text-neutral-500">
          <span>Logística Colaborativa Perú 4.0</span>
          <span>© {new Date().getFullYear()} CargaYa Inc.</span>
        </div>
      </div>

      {/* Right Column: Form Side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 md:p-20 bg-white">
        <div className="w-full max-w-md space-y-8">
          
          {/* Header */}
          <div className="space-y-2 text-left">
            <div className="lg:hidden flex items-center gap-3 mb-6">
              <span className="p-2 rounded-xl bg-gradient-to-r from-brand-600 to-emerald-600 text-white shadow-md shadow-brand-500/15">
                <Truck className="w-6 h-6" />
              </span>
              <span className="font-display font-black text-2xl tracking-tight text-neutral-900">CargaYa</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900">
              Bienvenido de nuevo
            </h1>
            <p className="text-sm text-neutral-500">
              ¿No tienes cuenta en la plataforma?{' '}
              <Link to={ROUTES.REGISTER} className="text-brand-600 hover:underline font-bold transition-all">
                Regístrate gratis
              </Link>
            </p>
          </div>

          {/* Global Alert messages */}
          {error && (
            <Alert variant="error" onClose={clearError} className="rounded-xl">
              {error}
            </Alert>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <Input
              id="login-email"
              label="Correo electrónico"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              error={errors.email}
              placeholder="correo@empresa.com"
              autoComplete="email"
              leftIcon={<Mail className="w-4 h-4" />}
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
              leftIcon={<Lock className="w-4 h-4" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-neutral-400 hover:text-neutral-600 transition-colors"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              required
            />

            {/* Remember & forgot links */}
            <div className="flex items-center justify-between text-xs sm:text-sm pt-1">
              <label className="flex items-center gap-2 text-neutral-600 font-medium cursor-pointer select-none">
                <input type="checkbox" className="rounded border-neutral-300 text-brand-600 focus:ring-brand-500 w-4 h-4" />
                <span>Recordar sesión</span>
              </label>
              <a href="#" className="text-brand-600 hover:underline font-bold transition-all">
                ¿Olvidaste tu contraseña?
              </a>
            </div>

            <Button
              id="login-submit"
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isLoading}
              disabled={isLoading}
              className="mt-4 shadow-lg shadow-brand-500/20"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Iniciar sesión
            </Button>
          </form>

        </div>
      </div>

    </div>
  )
}

export default LoginPage
