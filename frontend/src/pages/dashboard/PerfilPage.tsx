/**
 * CargaYa — Página de Perfil
 *
 * Muestra los datos del usuario autenticado con su perfil completo.
 * Compartida entre los tres roles.
 * Cambio de contraseña: placeholder para Sprint 5.
 */

import React from 'react'
import { useAuth } from '@/hooks/useAuth'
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
            <div className="flex items-start gap-3 py-2">
              <span className="text-lg w-6 text-center shrink-0">🔐</span>
              <div className="flex-1">
                <p className="text-xs text-neutral-400 font-medium">Contraseña</p>
                <p className="text-sm text-neutral-800 mt-0.5">••••••••</p>
              </div>
              <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-neutral-100 text-neutral-400">
                Sprint 5
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Edit placeholder */}
      <div className="bg-neutral-50 rounded-2xl border border-dashed border-neutral-200 p-6 text-center">
        <p className="text-sm text-neutral-400">
          ✏️ La edición del perfil estará disponible en el <strong>Sprint 5</strong>
        </p>
      </div>
    </div>
  )
}

export default PerfilPage
