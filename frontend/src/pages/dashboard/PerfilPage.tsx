/**
 * CargaYa — Página de Perfil
 *
 * Muestra los datos del usuario autenticado con su perfil completo.
 * Compartida entre los tres roles.
 */

import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { ROUTES } from '@/utils/constants'
import * as authService from '@/services/authService'
import { Input, Button, Alert } from '@/components/common'
import type { EmpresaProfile, TransportistaProfile } from '@/types'

// ─── Sub-componente: fila de dato ─────────────────────────────
const DataRow: React.FC<{ label: string; value: string | null | undefined; icon: string }> = ({
  label, value, icon,
}) => (
  <div className="flex items-start gap-3 py-3 border-b border-neutral-50 last:border-0">
    <span className="text-lg w-6 text-center shrink-0 mt-0.5">{icon}</span>
    <div className="flex-1 min-w-0">
      <p className="text-xs text-neutral-400 font-medium">{label}</p>
      <p className="text-sm text-neutral-800 mt-0.5 truncate">
        {value || <span className="text-neutral-300 italic">No especificado</span>}
      </p>
    </div>
  </div>
)

// ─── Sub-componente: badge de estado ──────────────────────────
const StatusBadge: React.FC<{ ok: boolean; okText: string; failText: string }> = ({
  ok, okText, failText,
}) => (
  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${ok ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
    <span className={`w-1.5 h-1.5 rounded-full ${ok ? 'bg-green-500' : 'bg-amber-500'}`} />
    {ok ? okText : failText}
  </span>
)

// ─── Perfil por rol ───────────────────────────────────────────
const EmpresaProfileSection: React.FC<{ profile: EmpresaProfile }> = ({ profile }) => (
  <div>
    <DataRow label="Razón Social"  value={profile.razon_social} icon="🏭" />
    <DataRow label="RUC"           value={profile.ruc}          icon="🪪" />
    <DataRow label="Teléfono"      value={profile.telefono}     icon="📞" />
    <DataRow label="Ciudad"        value={profile.ciudad}       icon="📍" />
    <DataRow label="Descripción"   value={profile.descripcion}  icon="📝" />
  </div>
)

const TransportistaProfileSection: React.FC<{ profile: TransportistaProfile }> = ({ profile }) => (
  <div>
    <DataRow label="Nombre completo"   value={profile.nombre_completo} icon="👤" />
    <DataRow label="DNI"               value={profile.dni}             icon="🪪" />
    <DataRow label="N° de Licencia"    value={profile.licencia}        icon="📋" />
    <DataRow label="Teléfono"          value={profile.telefono}        icon="📞" />
    <DataRow label="Ciudad"            value={profile.ciudad}          icon="📍" />
  </div>
)

// ─── Sub-componente: cambiar contraseña ───────────────────────
const ChangePasswordCard: React.FC = () => {
  const [isOpen, setIsOpen]     = useState(false)
  const [form, setForm]         = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [error, setError]       = useState<string | null>(null)
  const [success, setSuccess]   = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew]         = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }))
    if (error) setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.newPassword !== form.confirmPassword) {
      setError('Las contraseñas nuevas no coinciden.')
      return
    }
    setIsSaving(true)
    setError(null)
    try {
      await authService.changePassword({
        currentPassword: form.currentPassword,
        newPassword:     form.newPassword,
      })
      setSuccess(true)
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setTimeout(() => { setSuccess(false); setIsOpen(false) }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cambiar la contraseña.')
    } finally {
      setIsSaving(false)
    }
  }

  if (!isOpen) {
    return (
      <div className="flex items-start gap-3 py-2">
        <span className="text-lg w-6 text-center shrink-0">🔐</span>
        <div className="flex-1">
          <p className="text-xs text-neutral-400 font-medium">Contraseña</p>
          <p className="text-sm text-neutral-800 mt-0.5">••••••••</p>
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="text-xs font-bold px-2.5 py-1 rounded-full bg-brand-50 text-brand-600 hover:bg-brand-100 transition-colors shrink-0"
        >
          Cambiar
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 pt-1">
      {error   && <Alert variant="error">{error}</Alert>}
      {success && <Alert variant="success">Contraseña actualizada exitosamente.</Alert>}
      <Input
        id="pwd-current" label="Contraseña actual" type={showCurrent ? 'text' : 'password'} name="currentPassword"
        value={form.currentPassword} onChange={handleChange} autoComplete="current-password" required
        rightIcon={
          <button type="button" onClick={() => setShowCurrent((v) => !v)}
            className="text-neutral-400 hover:text-neutral-600 transition-colors" aria-label="Mostrar contraseña actual">
            {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        }
      />
      <Input
        id="pwd-new" label="Contraseña nueva" type={showNew ? 'text' : 'password'} name="newPassword"
        value={form.newPassword} onChange={handleChange} autoComplete="new-password"
        hint="Mín. 8 caracteres, 1 mayúscula y 1 número." required
        rightIcon={
          <button type="button" onClick={() => setShowNew((v) => !v)}
            className="text-neutral-400 hover:text-neutral-600 transition-colors" aria-label="Mostrar contraseña nueva">
            {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        }
      />
      <Input
        id="pwd-confirm" label="Confirmar contraseña nueva" type={showConfirm ? 'text' : 'password'} name="confirmPassword"
        value={form.confirmPassword} onChange={handleChange} autoComplete="new-password" required
        rightIcon={
          <button type="button" onClick={() => setShowConfirm((v) => !v)}
            className="text-neutral-400 hover:text-neutral-600 transition-colors" aria-label="Mostrar confirmación de contraseña">
            {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        }
      />
      <div className="flex gap-2 pt-1">
        <Button id="pwd-submit" type="submit" size="sm" isLoading={isSaving} disabled={isSaving}>
          Guardar contraseña
        </Button>
        <Button id="pwd-cancel" type="button" variant="ghost" size="sm" onClick={() => { setIsOpen(false); setError(null) }}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}

const ROLE_LABELS: Record<string, { label: string; bg: string; text: string }> = {
  empresa:       { label: 'Empresa',       bg: 'bg-blue-100',   text: 'text-blue-700' },
  transportista: { label: 'Transportista', bg: 'bg-green-100',  text: 'text-green-700' },
  admin:         { label: 'Administrador', bg: 'bg-purple-100', text: 'text-purple-700' },
}

// ─── Página ───────────────────────────────────────────────────
const PerfilPage: React.FC = () => {
  const { user, displayName } = useAuth()
  if (!user) return null

  const roleInfo = ROLE_LABELS[user.role]

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      {/* Header card */}
      <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden">
        {/* Cover gradient */}
        <div className="h-24 bg-gradient-to-r from-brand-600 to-brand-500" />

        {/* Avatar + info */}
        <div className="px-6 pb-6">
          <div className="flex items-end gap-4 -mt-10 mb-4">
            <div className="w-20 h-20 rounded-2xl bg-white shadow-lg border-2 border-white flex items-center justify-center text-3xl font-bold text-brand-700 font-display">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="pb-2 flex-1 min-w-0">
              <h1 className="text-xl font-bold text-neutral-900 truncate">{displayName}</h1>
              <p className="text-sm text-neutral-500 truncate">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${roleInfo.bg} ${roleInfo.text}`}>
              {roleInfo.label}
            </span>
            <StatusBadge ok={user.is_active}       okText="Cuenta activa"     failText="Cuenta inactiva" />
            <StatusBadge ok={user.email_verified}  okText="Email verificado"  failText="Email pendiente" />
          </div>
        </div>
      </div>

      {/* Profile data */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Datos del perfil */}
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5">
          <h2 className="text-sm font-bold text-neutral-800 mb-3 pb-2 border-b border-neutral-50">
            Datos del perfil
          </h2>

          {user.role === 'empresa' && user.profile && (
            <EmpresaProfileSection profile={user.profile as EmpresaProfile} />
          )}
          {user.role === 'transportista' && user.profile && (
            <TransportistaProfileSection profile={user.profile as TransportistaProfile} />
          )}
          {user.role === 'admin' && (
            <div className="py-6 text-center">
              <span className="text-3xl">⚙️</span>
              <p className="text-sm text-neutral-500 mt-2">Cuenta de administrador</p>
            </div>
          )}
        </div>

        {/* Seguridad + meta */}
        <div className="space-y-4">
          {/* Cuenta */}
          <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5">
            <h2 className="text-sm font-bold text-neutral-800 mb-3 pb-2 border-b border-neutral-50">
              Información de la cuenta
            </h2>
            <DataRow label="ID de usuario" value={user.id}                              icon="🔑" />
            <DataRow label="Miembro desde" value={new Date(user.created_at).toLocaleDateString('es-PE', { year: 'numeric', month: 'long', day: 'numeric' })} icon="📅" />
          </div>

          {/* Seguridad */}
          <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5">
            <h2 className="text-sm font-bold text-neutral-800 mb-3 pb-2 border-b border-neutral-50">
              Seguridad
            </h2>
            <ChangePasswordCard />
          </div>
        </div>
      </div>

      {/* Editar perfil */}
      {user.role !== 'admin' && (
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-6 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="text-sm font-bold text-neutral-800">¿Algo desactualizado?</p>
            <p className="text-xs text-neutral-500 mt-0.5">
              Actualiza tus datos de contacto y perfil cuando quieras.
            </p>
          </div>
          <Link
            to={ROUTES.DASHBOARD_EDITAR_PERFIL}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-500 text-white text-sm font-bold hover:bg-brand-600 transition-colors no-underline shrink-0"
          >
            ✏️ Editar perfil
          </Link>
        </div>
      )}
    </div>
  )
}

export default PerfilPage
