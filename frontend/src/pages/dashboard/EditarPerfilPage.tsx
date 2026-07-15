/**
 * CargaYa — Editar Perfil (role-aware: empresa | transportista)
 */
import React, { useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import { updateTransportistaProfile, updateEmpresaProfile } from '@/services/perfilService'
import { Input, Button, Alert } from '@/components/common'
import type {
  TransportistaProfile, EmpresaProfile,
  UpdateTransportistaProfilePayload, UpdateEmpresaProfilePayload
} from '@/types'

const EditarPerfilPage: React.FC = () => {
  const { user, setProfile } = useAuthStore()
  const [isSaving,  setIsSaving]  = useState(false)
  const [error,     setError]     = useState<string | null>(null)
  const [success,   setSuccess]   = useState(false)

  // ── Transportista form ─────────────────────────────────────
  const tp = user?.profile as TransportistaProfile | null
  const [tForm, setTForm] = useState<UpdateTransportistaProfilePayload>({
    nombre_completo: tp?.nombre_completo ?? '',
    telefono:        tp?.telefono        ?? '',
    ciudad:          tp?.ciudad          ?? '',
    licencia:        tp?.licencia        ?? '',
  })

  // ── Empresa form ─────────────────────────────────────────
  const ep = user?.profile as EmpresaProfile | null
  const [eForm, setEForm] = useState<UpdateEmpresaProfilePayload>({
    razon_social: ep?.razon_social ?? '',
    telefono:     ep?.telefono     ?? '',
    ciudad:       ep?.ciudad       ?? '',
    descripcion:  ep?.descripcion  ?? '',
  })

  const handleT = (e: React.ChangeEvent<HTMLInputElement>) =>
    setTForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const handleE = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setEForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    setIsSaving(true); setError(null); setSuccess(false)
    try {
      if (user?.role === 'transportista') {
        const updated = await updateTransportistaProfile(tForm)
        setProfile(updated as import('@/types').TransportistaProfile)
      } else if (user?.role === 'empresa') {
        const updated = await updateEmpresaProfile(eForm)
        setProfile(updated as import('@/types').EmpresaProfile)
      }
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al guardar el perfil')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900 font-display">Editar perfil</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Actualiza tu información personal y de contacto.
        </p>
      </div>

      {error   && <Alert variant="error"   onClose={() => setError(null)}>{error}</Alert>}
      {success && (
        <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-xl">
          <span className="text-xl">✅</span>
          <p className="text-sm font-semibold text-green-800">Perfil actualizado exitosamente.</p>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-6 sm:p-8">
        {/* Email (no editable) */}
        <div className="mb-6 p-3 bg-neutral-50 rounded-xl border border-neutral-100">
          <p className="text-xs text-neutral-400 font-semibold uppercase tracking-wide">Email (no editable)</p>
          <p className="text-sm font-medium text-neutral-700 mt-0.5">{user?.email}</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {user?.role === 'transportista' ? (
            <>
              <Input id="p-nombre" label="Nombre completo" name="nombre_completo"
                value={tForm.nombre_completo ?? ''} onChange={handleT}
                placeholder="Juan Pérez García" required />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input id="p-telefono" label="Teléfono" name="telefono"
                  value={tForm.telefono ?? ''} onChange={handleT} placeholder="+51 999 999 999" />
                <Input id="p-ciudad" label="Ciudad" name="ciudad"
                  value={tForm.ciudad ?? ''} onChange={handleT} placeholder="Lima" />
              </div>
              <Input id="p-licencia" label="N° de licencia de conducir" name="licencia"
                value={tForm.licencia ?? ''} onChange={handleT} placeholder="Q12345678" />
            </>
          ) : user?.role === 'empresa' ? (
            <>
              <Input id="p-razon" label="Razón social" name="razon_social"
                value={eForm.razon_social ?? ''} onChange={handleE}
                placeholder="Mi Empresa SAC" required />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input id="p-tel" label="Teléfono" name="telefono"
                  value={eForm.telefono ?? ''} onChange={handleE} placeholder="+51 01 234 5678" />
                <Input id="p-ciu" label="Ciudad" name="ciudad"
                  value={eForm.ciudad ?? ''} onChange={handleE} placeholder="Lima" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="p-desc" className="text-sm font-medium text-neutral-700">
                  Descripción <span className="text-neutral-400 font-normal">(opcional)</span>
                </label>
                <textarea id="p-desc" name="descripcion" rows={3}
                  value={eForm.descripcion ?? ''} onChange={handleE}
                  placeholder="Descripción de tu empresa..."
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm text-neutral-900 bg-white outline-none resize-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100" />
              </div>
            </>
          ) : (
            <p className="text-sm text-neutral-500">Los administradores no tienen perfil editable.</p>
          )}

          {user?.role !== 'admin' && (
            <Button id="p-submit" type="submit" variant="primary" size="lg"
              isLoading={isSaving} disabled={isSaving}
              className="w-full sm:w-auto sm:min-w-[180px]">
              Guardar cambios
            </Button>
          )}
        </form>
      </div>
    </div>
  )
}

export default EditarPerfilPage
