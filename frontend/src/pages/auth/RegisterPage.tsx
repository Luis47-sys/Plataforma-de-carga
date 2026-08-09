import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '@/utils/constants'
import { useAuthStore } from '@/store/authStore'
import { Input, Button, Alert } from '@/components/common'
import RoleSelector from '@/components/auth/RoleSelector'
import type { RegisterPayload } from '@/types'
import { 
  Mail, 
  Lock, 
  Phone, 
  MapPin, 
  Truck, 
  ShieldCheck, 
  Building2, 
  Eye, 
  EyeOff, 
  ArrowLeft, 
  UserPlus 
} from 'lucide-react'

type Step = 1 | 2

interface CommonFields {
  email: string
  password: string
  confirmPassword: string
  telefono: string
  ciudad: string
}

interface EmpresaFields {
  razon_social: string
  ruc: string
}

interface TransportistaFields {
  nombre_completo: string
  dni: string
  licencia: string
}

type FormData = CommonFields & EmpresaFields & TransportistaFields

const initialForm: FormData = {
  email: '', password: '', confirmPassword: '',
  telefono: '', ciudad: '',
  razon_social: '', ruc: '',
  nombre_completo: '', dni: '', licencia: '',
}

const RegisterPage: React.FC = () => {
  const navigate = useNavigate()
  const { register, isLoading, error, clearError } = useAuthStore()

  const [step, setStep]         = useState<Step>(1)
  const [role, setRole]         = useState<'empresa' | 'transportista' | null>(null)
  const [form, setForm]         = useState<FormData>(initialForm)
  const [errors, setErrors]     = useState<Partial<FormData & { role: string }>>({})
  const [showPass, setShowPass] = useState(false)
  const [showConfirmPass, setShowConfirmPass] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setForm((p) => ({ ...p, [name]: value }))
    if (errors[name as keyof typeof errors]) {
      setErrors((p) => ({ ...p, [name]: undefined }))
    }
    if (error) clearError()
  }

  const validateStep1 = () => {
    if (!role) {
      setErrors({ role: 'Selecciona el tipo de cuenta.' })
      return false
    }
    setErrors({})
    return true
  }

  const validateStep2 = () => {
    const errs: Partial<FormData> = {}
    if (!form.email)      errs.email    = 'El correo es requerido.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Correo inválido.'
    if (!form.password)   errs.password = 'La contraseña es requerida.'
    else if (form.password.length < 8)   errs.password = 'Mínimo 8 caracteres.'
    else if (!/[A-Z]/.test(form.password)) errs.password = 'Debe incluir una mayúscula.'
    else if (!/[0-9]/.test(form.password)) errs.password = 'Debe incluir un número.'
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Las contraseñas no coinciden.'

    if (role === 'empresa') {
      if (!form.razon_social) errs.razon_social = 'La razón social es requerida.'
      if (!form.ruc)          errs.ruc          = 'El RUC es requerido.'
      else if (form.ruc.length !== 11 || !/^\d+$/.test(form.ruc)) errs.ruc = 'El RUC debe tener 11 dígitos.'
    }
    if (role === 'transportista') {
      if (!form.nombre_completo) errs.nombre_completo = 'El nombre completo es requerido.'
      if (!form.dni)             errs.dni             = 'El DNI es requerido.'
      else if (form.dni.length !== 8 || !/^\d+$/.test(form.dni)) errs.dni = 'El DNI debe tener 8 dígitos.'
    }

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleNext = () => {
    if (validateStep1()) setStep(2)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateStep2() || !role) return

    const payload: RegisterPayload =
      role === 'empresa'
        ? { email: form.email, password: form.password, role: 'empresa',
            razon_social: form.razon_social, ruc: form.ruc,
            telefono: form.telefono || undefined, ciudad: form.ciudad || undefined }
        : { email: form.email, password: form.password, role: 'transportista',
            nombre_completo: form.nombre_completo, dni: form.dni,
            telefono: form.telefono || undefined, ciudad: form.ciudad || undefined,
            licencia: form.licencia || undefined }

    try {
      await register(payload)
      navigate(ROUTES.DASHBOARD, { replace: true })
    } catch {
      // El error queda en el store
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex items-stretch overflow-hidden">
      
      {/* Left Column: Premium Side Graphic Panel */}
      <div className="hidden lg:flex lg:w-1/3 bg-neutral-950 text-white relative flex-col justify-between p-12 overflow-hidden border-r border-neutral-900">
        
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-brand-500/10 blur-[130px] rounded-full pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-64 h-64 bg-emerald-500/5 blur-[100px] rounded-full pointer-events-none" />

        {/* Branding header */}
        <Link to={ROUTES.HOME} className="flex items-center gap-3 font-extrabold text-2xl text-white self-start relative z-10">
          <span className="p-2 rounded-xl bg-gradient-to-r from-brand-600 to-emerald-600 text-white shadow-md shadow-brand-500/15">
            <Truck className="w-6 h-6" />
          </span>
          <span className="font-display font-black text-2xl tracking-tight">CargaYa</span>
        </Link>

        {/* Text Area */}
        <div className="relative z-10 space-y-6">
          <h2 className="text-4xl font-extrabold tracking-tight leading-tight">
            Únete a la <span className="bg-gradient-to-r from-brand-400 to-emerald-300 bg-clip-text text-transparent">red logística</span> más eficiente.
          </h2>
          <p className="text-sm text-neutral-400 leading-relaxed">
            Regístrate en pocos pasos y empieza a publicar cargas, postular a viajes de retorno y monitorear el tracking GPS con total seguridad corporativa.
          </p>
          <div className="flex items-center gap-3 text-sm text-neutral-300">
            <ShieldCheck className="w-5 h-5 text-brand-400" />
            <span>Verificación rápida de RUC & DNI</span>
          </div>
        </div>

        {/* Branding footer */}
        <div className="relative z-10 text-xs text-neutral-500">
          <span>© {new Date().getFullYear()} CargaYa Inc.</span>
        </div>
      </div>

      {/* Right Column: Steps Form Panel */}
      <div className="w-full lg:w-2/3 flex items-center justify-center p-6 sm:p-12 md:p-16 bg-white overflow-y-auto">
        <div className="w-full max-w-lg space-y-8 py-6">
          
          {/* Header branding on mobile */}
          <div className="lg:hidden flex items-center gap-3 mb-6">
            <span className="p-2 rounded-xl bg-gradient-to-r from-brand-600 to-emerald-600 text-white shadow-md">
              <Truck className="w-6 h-6" />
            </span>
            <span className="font-display font-black text-2xl tracking-tight text-neutral-900">CargaYa</span>
          </div>

          {/* Stepper progress layout */}
          <div className="flex items-center gap-3 bg-neutral-50 border border-neutral-200/60 rounded-2xl p-4">
            <div className="flex items-center gap-2">
              <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold transition-all ${
                step >= 1 ? 'bg-brand-500 text-white' : 'bg-neutral-200 text-neutral-500'
              }`}>
                {step > 1 ? '✓' : '1'}
              </span>
              <span className="text-xs font-bold text-neutral-700">Tipo de cuenta</span>
            </div>
            <div className="flex-1 h-0.5 bg-neutral-200 rounded" />
            <div className="flex items-center gap-2">
              <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold transition-all ${
                step >= 2 ? 'bg-brand-500 text-white' : 'bg-neutral-200 text-neutral-500'
              }`}>
                2
              </span>
              <span className="text-xs font-bold text-neutral-700">Formulario</span>
            </div>
          </div>

          {/* Form Content Step 1 */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
                  ¿Qué tipo de cuenta necesitas?
                </h1>
                <p className="text-sm text-neutral-500 mt-1">
                  ¿Ya tienes cuenta creada?{' '}
                  <Link to={ROUTES.LOGIN} className="text-brand-600 hover:underline font-bold transition-colors">
                    Inicia sesión
                  </Link>
                </p>
              </div>

              <RoleSelector selected={role} onChange={setRole} />

              {errors.role && (
                <Alert variant="error" className="rounded-xl">{errors.role}</Alert>
              )}

              <Button
                id="register-next"
                variant="primary"
                size="lg"
                fullWidth
                onClick={handleNext}
                rightIcon={<UserPlus className="w-5 h-5" />}
              >
                Continuar con tus datos
              </Button>
            </div>
          )}

          {/* Form Content Step 2 */}
          {step === 2 && role && (
            <div className="space-y-6">
              <div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-sm text-brand-600 hover:text-brand-700 font-bold flex items-center gap-1 mb-4"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Cambiar tipo de cuenta
                </button>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
                  {role === 'empresa' ? (
                    <span className="flex items-center gap-2.5">
                      <Building2 className="w-7 h-7 text-brand-500" /> Datos de la Empresa
                    </span>
                  ) : (
                    <span className="flex items-center gap-2.5">
                      <Truck className="w-7 h-7 text-brand-500" /> Datos del Transportista
                    </span>
                  )}
                </h1>
              </div>

              {error && (
                <Alert variant="error" onClose={clearError} className="rounded-xl">{error}</Alert>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {role === 'empresa' && (
                  <>
                    <Input id="reg-razon-social" label="Razón Social" name="razon_social"
                      value={form.razon_social} onChange={handleChange} error={errors.razon_social}
                      placeholder="Empresa Distribuidora S.A.C." required />
                    <Input id="reg-ruc" label="RUC de la empresa" name="ruc"
                      value={form.ruc} onChange={handleChange} error={errors.ruc}
                      placeholder="20123456789" maxLength={11} required />
                  </>
                )}
                {role === 'transportista' && (
                  <>
                    <Input id="reg-nombre" label="Nombre completo" name="nombre_completo"
                      value={form.nombre_completo} onChange={handleChange} error={errors.nombre_completo}
                      placeholder="Juan Alberto Pérez" required />
                    <Input id="reg-dni" label="DNI de identidad" name="dni"
                      value={form.dni} onChange={handleChange} error={errors.dni}
                      placeholder="12345678" maxLength={8} required />
                    <Input id="reg-licencia" label="N° de Licencia de conducir (opcional)" name="licencia"
                      value={form.licencia} onChange={handleChange}
                      placeholder="A-IIIc" />
                  </>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input id="reg-telefono" label="Teléfono de contacto" name="telefono"
                    type="tel" value={form.telefono} onChange={handleChange}
                    placeholder="999 888 777" leftIcon={<Phone className="w-4 h-4" />} />
                  <Input id="reg-ciudad" label="Ciudad operativa" name="ciudad"
                    value={form.ciudad} onChange={handleChange}
                    placeholder="Lima" leftIcon={<MapPin className="w-4 h-4" />} />
                </div>

                <Input id="reg-email" label="Correo electrónico" name="email"
                  type="email" value={form.email} onChange={handleChange} error={errors.email}
                  placeholder="correo@empresa.com" autoComplete="email"
                  leftIcon={<Mail className="w-4 h-4" />} required />

                <Input id="reg-password" label="Contraseña de acceso" name="password"
                  type={showPass ? 'text' : 'password'} value={form.password}
                  onChange={handleChange} error={errors.password}
                  placeholder="Mín. 8 caracteres, 1 mayúscula, 1 número"
                  autoComplete="new-password" leftIcon={<Lock className="w-4 h-4" />}
                  hint="Debe contener al menos una mayúscula y un número."
                  rightIcon={
                    <button type="button" onClick={() => setShowPass((v) => !v)}
                      className="text-neutral-400 hover:text-neutral-600 transition-colors" aria-label="Toggle password">
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  }
                  required />

                <Input id="reg-confirm-password" label="Confirmar contraseña" name="confirmPassword"
                  type={showConfirmPass ? 'text' : 'password'} value={form.confirmPassword}
                  onChange={handleChange} error={errors.confirmPassword}
                  placeholder="••••••••" autoComplete="new-password"
                  leftIcon={<Lock className="w-4 h-4" />}
                  rightIcon={
                    <button type="button" onClick={() => setShowConfirmPass((v) => !v)}
                      className="text-neutral-400 hover:text-neutral-600 transition-colors" aria-label="Toggle confirm password">
                      {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  }
                  required />

                <Button
                  id="register-submit"
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  isLoading={isLoading}
                  disabled={isLoading}
                  className="mt-4 shadow-lg shadow-brand-500/20"
                >
                  Crear cuenta gratis
                </Button>
              </form>

              <p className="text-xs text-neutral-400 text-center leading-normal">
                Al continuar aceptas nuestra política de privacidad y los{' '}
                <span className="underline cursor-pointer font-bold text-neutral-600">Términos de servicio</span>.
              </p>
            </div>
          )}

        </div>
      </div>

    </div>
  )
}

export default RegisterPage
