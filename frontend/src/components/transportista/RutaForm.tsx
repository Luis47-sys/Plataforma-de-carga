/**
 * CargaYa — RutaForm
 * Formulario reutilizable para crear y editar rutas de retorno.
 */
import React, { useState, useEffect } from 'react'
import { Input, Button, Alert } from '@/components/common'
import type { CreateRutaPayload, RutaEstado, Vehiculo } from '@/types'

interface RutaFormProps {
  initialData?:  Partial<CreateRutaPayload & { estado?: RutaEstado }>
  vehiculos?:    Vehiculo[]
  onSubmit:      (data: CreateRutaPayload) => Promise<void>
  isEditing?:    boolean
  isSaving?:     boolean
  serverError?:  string | null
  onClearError?: () => void
}

interface Errors {
  origen?: string; destino?: string; fecha_salida?: string
  fecha_llegada_est?: string; capacidad_disponible_kg?: string; precio_por_kg?: string
}

// Fecha local del navegador (no UTC) para que "hoy" coincida con el
// calendario real del usuario sin importar su huso horario.
const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const RutaForm: React.FC<RutaFormProps> = ({
  initialData, vehiculos = [], onSubmit, isEditing = false,
  isSaving = false, serverError, onClearError,
}) => {
  const [form, setForm] = useState<CreateRutaPayload>({
    origen:                  initialData?.origen                  ?? '',
    destino:                 initialData?.destino                 ?? '',
    fecha_salida:            initialData?.fecha_salida            ?? today(),
    fecha_llegada_est:       initialData?.fecha_llegada_est       ?? '',
    capacidad_disponible_kg: initialData?.capacidad_disponible_kg ?? 0,
    precio_por_kg:           initialData?.precio_por_kg           ?? 0,
    descripcion:             initialData?.descripcion             ?? '',
    vehiculo_id:             initialData?.vehiculo_id             ?? '',
  })
  const [errors, setErrors] = useState<Errors>({})

  useEffect(() => {
    if (initialData?.origen) setForm(p => ({ ...p, ...initialData }))
  }, [initialData?.origen]) // eslint-disable-line

  const ch = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setForm(p => ({ ...p, [name]: value }))
    if (errors[name as keyof Errors]) setErrors(p => ({ ...p, [name]: undefined }))
    serverError && onClearError?.()
  }

  const validate = (): boolean => {
    const e: Errors = {}
    if (!form.origen.trim())  e.origen  = 'El origen es requerido.'
    if (!form.destino.trim()) e.destino = 'El destino es requerido.'
    if (!form.fecha_salida)   e.fecha_salida = 'La fecha de salida es requerida.'
    else if (form.fecha_salida < today()) e.fecha_salida = 'La fecha no puede ser en el pasado.'
    if (form.fecha_llegada_est && form.fecha_llegada_est < form.fecha_salida)
      e.fecha_llegada_est = 'Debe ser posterior a la fecha de salida.'
    if (!form.capacidad_disponible_kg || Number(form.capacidad_disponible_kg) <= 0)
      e.capacidad_disponible_kg = 'La capacidad debe ser mayor a 0 kg.'
    if (Number(form.precio_por_kg) < 0)
      e.precio_por_kg = 'El precio no puede ser negativo.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!validate()) return
    await onSubmit({
      ...form,
      capacidad_disponible_kg: Number(form.capacidad_disponible_kg),
      precio_por_kg:           Number(form.precio_por_kg),
      fecha_llegada_est:       form.fecha_llegada_est || undefined,
      vehiculo_id:             form.vehiculo_id       || undefined,
    })
  }

  const LocIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
    </svg>
  )
  const CalIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/>
      <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  )

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {serverError && <Alert variant="error" onClose={onClearError}>{serverError}</Alert>}

      {/* Origen y Destino */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input id="r-origen" label="Ciudad de origen" name="origen"
          value={form.origen} onChange={ch} error={errors.origen}
          placeholder="Arequipa - Cerro Colorado" leftIcon={<LocIcon />} required />
        <Input id="r-destino" label="Ciudad de destino" name="destino"
          value={form.destino} onChange={ch} error={errors.destino}
          placeholder="Lima - Ate Vitarte" leftIcon={<LocIcon />} required />
      </div>

      {/* Fechas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input id="r-salida" label="Fecha de salida" name="fecha_salida"
          type="date" min={today()}
          value={form.fecha_salida} onChange={ch}
          error={errors.fecha_salida} leftIcon={<CalIcon />} required />
        <Input id="r-llegada" label="Llegada estimada (opcional)" name="fecha_llegada_est"
          type="date" min={form.fecha_salida || today()}
          value={form.fecha_llegada_est ?? ''} onChange={ch}
          error={errors.fecha_llegada_est} leftIcon={<CalIcon />} />
      </div>

      {/* Capacidad y Precio */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input id="r-capacidad" label="Capacidad disponible (kg)" name="capacidad_disponible_kg"
          type="number" min="1" step="0.1"
          value={form.capacidad_disponible_kg || ''} onChange={ch}
          error={errors.capacidad_disponible_kg} placeholder="5000" required />
        <Input id="r-precio" label="Precio por kg (S/.)" name="precio_por_kg"
          type="number" min="0" step="0.01"
          value={form.precio_por_kg || ''} onChange={ch}
          error={errors.precio_por_kg} placeholder="0.45" required />
      </div>

      {/* Vehículo (opcional si hay vehiculos registrados) */}
      {vehiculos.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="r-vehiculo" className="text-sm font-medium text-neutral-700">Vehículo (opcional)</label>
          <select id="r-vehiculo" name="vehiculo_id" value={form.vehiculo_id ?? ''}
            onChange={ch}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm text-neutral-900
              bg-white outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100">
            <option value="">Sin vehículo específico</option>
            {vehiculos.map(v => (
              <option key={v.id} value={v.id}>
                {v.is_principal ? '⭐ ' : ''}{v.marca} {v.modelo} ({v.placa}) — {v.capacidad_kg} kg
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Descripción */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="r-desc" className="text-sm font-medium text-neutral-700">
          Descripción <span className="text-neutral-400 font-normal">(opcional)</span>
        </label>
        <textarea id="r-desc" name="descripcion" rows={3}
          value={form.descripcion ?? ''} onChange={ch}
          placeholder="Detalles adicionales: tipo de carga aceptada, condiciones especiales..."
          maxLength={1000}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm text-neutral-900 
            bg-white outline-none resize-none placeholder:text-neutral-400
            focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
        <p className="text-xs text-neutral-400 text-right">{(form.descripcion ?? '').length}/1000</p>
      </div>

      <Button id="r-submit" type="submit" variant="primary" size="lg"
        isLoading={isSaving} disabled={isSaving}
        className="w-full sm:w-auto sm:min-w-[200px]">
        {isEditing ? 'Guardar cambios' : 'Publicar ruta'}
      </Button>
    </form>
  )
}

export default RutaForm
