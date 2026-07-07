/**
 * CargaYa — Página de Registro
 *
 * Formulario de registro en 2 pasos:
 * Paso 1: Selección de rol (Empresa / Transportista)
 * Paso 2: Datos específicos según el rol elegido
 *
 * Al registrarse exitosamente, redirige al home con sesión iniciada.
 */

import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '@/utils/constants'
import { useAuthStore } from '@/store/authStore'
import { Input, Button, Alert } from '@/components/common'
import RoleSelector from '@/components/auth/RoleSelector'
import type { RegisterPayload } from '@/types'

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
const PhoneIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13 19.79 19.79 0 0 1 1.61 4.18 2 2 0 0 1 3.6 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 9.5a16 16 0 0 0 6.59 6.59l.97-.97a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
  </svg>
)
const MapPinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
  </svg>
)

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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setForm((p) => ({ ...p, [name]: value }))
    if (errors[name as keyof typeof errors]) {
      setErrors((p) => ({ ...p, [name]: undefined }))
    }
    if (error) clearError()
  }

  // ── Paso 1: validar selección de rol ──────────────────────────
  const validateStep1 = () => {
    if (!role) {
      setErrors({ role: 'Selecciona el tipo de cuenta.' })
      return false
    }
    setErrors({})
    return true
  }

  // ── Paso 2: validar formulario completo ───────────────────────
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
      navigate(ROUTES.HOME, { replace: true })
    } catch {
      // Error queda en el store
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-blue-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-neutral-100 overflow-hidden">

          {/* Header */}
          <div className="bg-gradient-to-r from-brand-600 to-brand-500 px-8 py-7">
            <div className="flex items-center gap-3 mb-1">
              <span className="text-white text-2xl">🚛</span>
              <span className="text-white font-display text-2xl font-bold">CargaYa</span>
            </div>
            <p className="text-brand-100 text-sm">Crea tu cuenta gratis</p>

            {/* Steps indicator */}
            <div className="flex items-center gap-2 mt-4">
              {[1, 2].map((s) => (
                <React.Fragment key={s}>
                  <div className={[
                    'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                    step >= s ? 'bg-white text-brand-600' : 'bg-brand-400/40 text-white',
                  ].join(' ')}>
                    {step > s ? '✓' : s}
                  </div>
                  {s < 2 && <div className={`flex-1 h-0.5 rounded ${step > s ? 'bg-white' : 'bg-brand-400/40'}`} />}
                </React.Fragment>
              ))}
              <span className="text-brand-100 text-xs ml-2">
                {step === 1 ? 'Tipo de cuenta' : 'Tus datos'}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="px-8 py-8">
            {step === 1 && (
              // ── Paso 1: Selector de rol ──────────────────────
              <div className="space-y-5">
                <div>
                  <h1 className="text-xl font-bold text-neutral-800 mb-1">¿Qué tipo de cuenta necesitas?</h1>
                  <p className="text-sm text-neutral-500">
                    Ya tienes cuenta?{' '}
                    <Link to={ROUTES.LOGIN} className="text-brand-600 hover:underline font-medium">
                      Inicia sesión
                    </Link>
                  </p>
                </div>

                <RoleSelector selected={role} onChange={setRole} />

                {errors.role && (
                  <Alert variant="error">{errors.role}</Alert>
                )}

                <Button
                  id="register-next"
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={handleNext}
                >
                  Continuar →
                </Button>
              </div>
            )}

            {step === 2 && role && (
              // ── Paso 2: Formulario de datos ───────────────────
              <div className="space-y-5">
                <div>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-sm text-brand-600 hover:underline flex items-center gap-1 mb-3"
                  >
                    ← Cambiar tipo de cuenta
                  </button>
                  <h1 className="text-xl font-bold text-neutral-800 mb-1">
                    {role === 'empresa' ? '🏭 Datos de la empresa' : '🚛 Datos del transportista'}
                  </h1>
                </div>

                {error && (
                  <Alert variant="error" onClose={clearError}>{error}</Alert>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  {/* Campos específicos del rol */}
                  {role === 'empresa' && (
                    <>
                      <Input id="reg-razon-social" label="Razón Social" name="razon_social"
                        value={form.razon_social} onChange={handleChange} error={errors.razon_social}
                        placeholder="Industrias Andinas SAC" required />
                      <Input id="reg-ruc" label="RUC" name="ruc"
                        value={form.ruc} onChange={handleChange} error={errors.ruc}
                        placeholder="20123456789" maxLength={11} required />
                    </>
                  )}
                  {role === 'transportista' && (
                    <>
                      <Input id="reg-nombre" label="Nombre completo" name="nombre_completo"
                        value={form.nombre_completo} onChange={handleChange} error={errors.nombre_completo}
                        placeholder="Juan Pérez García" required />
                      <Input id="reg-dni" label="DNI" name="dni"
                        value={form.dni} onChange={handleChange} error={errors.dni}
                        placeholder="12345678" maxLength={8} required />
                      <Input id="reg-licencia" label="N° de Licencia (opcional)" name="licencia"
                        value={form.licencia} onChange={handleChange}
                        placeholder="A-IIIb" />
                    </>
                  )}

                  {/* Campos comunes */}
                  <div className="grid grid-cols-2 gap-3">
                    <Input id="reg-telefono" label="Teléfono" name="telefono"
                      type="tel" value={form.telefono} onChange={handleChange}
                      placeholder="987 654 321" leftIcon={<PhoneIcon />} />
                    <Input id="reg-ciudad" label="Ciudad" name="ciudad"
                      value={form.ciudad} onChange={handleChange}
                      placeholder="Lima" leftIcon={<MapPinIcon />} />
                  </div>

                  <Input id="reg-email" label="Correo electrónico" name="email"
                    type="email" value={form.email} onChange={handleChange} error={errors.email}
                    placeholder="tu@correo.com" autoComplete="email"
                    leftIcon={<MailIcon />} required />

                  <Input id="reg-password" label="Contraseña" name="password"
                    type={showPass ? 'text' : 'password'} value={form.password}
                    onChange={handleChange} error={errors.password}
                    placeholder="Mín. 8 caracteres, 1 mayúscula, 1 número"
                    autoComplete="new-password" leftIcon={<LockIcon />}
                    hint="Mínimo 8 caracteres, una mayúscula y un número"
                    rightIcon={
                      <button type="button" onClick={() => setShowPass((v) => !v)}
                        className="text-neutral-400 hover:text-neutral-600" aria-label="Toggle password">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                        </svg>
                      </button>
                    }
                    required />

                  <Input id="reg-confirm-password" label="Confirmar contraseña" name="confirmPassword"
                    type="password" value={form.confirmPassword}
                    onChange={handleChange} error={errors.confirmPassword}
                    placeholder="••••••••" autoComplete="new-password"
                    leftIcon={<LockIcon />} required />

                  <Button
                    id="register-submit"
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    isLoading={isLoading}
                    disabled={isLoading}
                    className="mt-2"
                  >
                    Crear cuenta gratis
                  </Button>
                </form>

                <p className="text-xs text-neutral-400 text-center">
                  Al registrarte aceptas nuestros{' '}
                  <span className="underline cursor-pointer">Términos de servicio</span>
                </p>
              </div>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-neutral-400 mt-5">
          © {new Date().getFullYear()} CargaYa — Reduciendo viajes vacíos
        </p>
      </div>
    </div>
  )
}

export default RegisterPage
