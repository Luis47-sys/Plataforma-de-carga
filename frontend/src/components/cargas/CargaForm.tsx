/**
 * CargaYa — CargaForm
 *
 * Formulario reutilizable para crear y editar cargas.
 * Recibe initialData para modo edición (prellenado).
 * Valida todos los campos antes de invocar onSubmit.
 */

import React, { useState, useEffect } from 'react'
import { Input, Button, Alert } from '@/components/common'
import type { CreateCargaPayload } from '@/types'

interface CargaFormProps {
  initialData?: Partial<CreateCargaPayload>
  onSubmit:    (data: CreateCargaPayload) => Promise<void>
  isEditing?:  boolean
  isSaving?:   boolean
  serverError?: string | null
  onClearError?: () => void
}

const TIPOS_MERCANCIA = [
  'Alimentos y bebidas',
  'Electrodomésticos',
  'Electrónica y tecnología',
  'Materiales de construcción',
  'Textiles y confecciones',
  'Maquinaria y equipos',
  'Productos farmacéuticos',
  'Muebles y decoración',
  'Automotriz y repuestos',
  'Otro',
]

interface FormErrors {
  origen?:         string
  destino?:        string
  peso?:           string
  tipo_mercancia?: string
  precio?:         string
  fecha_carga?:    string
  descripcion?:    string
}

// Fecha local del navegador (no UTC) para que "hoy" coincida con el
// calendario real del usuario sin importar su huso horario.
const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Un tipo_mercancia que llegue del servidor y no esté en la lista fija
// es un valor "Otro" personalizado guardado previamente.
const isCustomTipo = (t: string) => !!t && !TIPOS_MERCANCIA.includes(t)

const CargaForm: React.FC<CargaFormProps> = ({
  initialData,
  onSubmit,
  isEditing  = false,
  isSaving   = false,
  serverError,
  onClearError,
}) => {
  const initialTipoEsOtro = isCustomTipo(initialData?.tipo_mercancia ?? '')

  const [form, setForm] = useState<CreateCargaPayload>({
    origen:         initialData?.origen         ?? '',
    destino:        initialData?.destino        ?? '',
    peso:           initialData?.peso           ?? 0,
    tipo_mercancia: initialTipoEsOtro ? 'Otro' : (initialData?.tipo_mercancia ?? ''),
    precio:         initialData?.precio         ?? 0,
    fecha_carga:    initialData?.fecha_carga    ?? today(),
    descripcion:    initialData?.descripcion    ?? '',
    estado:         initialData?.estado         ?? 'pendiente',
  })
  const [otroTipo, setOtroTipo] = useState(initialTipoEsOtro ? (initialData?.tipo_mercancia ?? '') : '')
  const [errors, setErrors] = useState<FormErrors>({})

  // Re-sincronizar si cambió initialData (cuando llega del servidor en edición)
  useEffect(() => {
    if (initialData) {
      const esOtro = isCustomTipo(initialData.tipo_mercancia ?? '')
      setForm((prev) => ({
        ...prev,
        ...initialData,
        tipo_mercancia: esOtro ? 'Otro' : (initialData.tipo_mercancia ?? prev.tipo_mercancia),
      }))
      if (esOtro) setOtroTipo(initialData.tipo_mercancia ?? '')
    }
  }, [initialData?.origen]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setForm((p) => ({ ...p, [name]: value }))
    if (errors[name as keyof FormErrors]) setErrors((p) => ({ ...p, [name]: undefined }))
    if (serverError) onClearError?.()
  }

  const handleOtroTipoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setOtroTipo(e.target.value)
    if (errors.tipo_mercancia) setErrors((p) => ({ ...p, tipo_mercancia: undefined }))
    if (serverError) onClearError?.()
  }

  const validate = (): boolean => {
    const errs: FormErrors = {}
    if (!form.origen.trim())    errs.origen   = 'El origen es requerido.'
    if (!form.destino.trim())   errs.destino  = 'El destino es requerido.'
    if (!form.tipo_mercancia)   errs.tipo_mercancia = 'Selecciona el tipo de mercancía.'
    else if (form.tipo_mercancia === 'Otro' && !otroTipo.trim())
      errs.tipo_mercancia = 'Especifica el tipo de mercancía.'
    if (!form.peso || Number(form.peso) <= 0)    errs.peso   = 'El peso debe ser mayor a 0 kg.'
    if (Number(form.precio) < 0) errs.precio = 'El precio no puede ser negativo.'
    if (!form.fecha_carga)      errs.fecha_carga = 'La fecha es requerida.'
    else if (form.fecha_carga < today()) errs.fecha_carga = 'La fecha no puede ser en el pasado.'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    await onSubmit({
      ...form,
      tipo_mercancia: form.tipo_mercancia === 'Otro' ? otroTipo.trim() : form.tipo_mercancia,
      peso:   Number(form.peso),
      precio: Number(form.precio),
    })
  }

  const LocationIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
    </svg>
  )
  const WeightIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>
      <path d="M16 10a4 4 0 01-8 0"/>
    </svg>
  )
  const MoneyIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
    </svg>
  )
  const CalendarIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/>
      <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  )

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">

      {serverError && (
        <Alert variant="error" onClose={onClearError}>{serverError}</Alert>
      )}

      {/* Origen y Destino */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          id="carga-origen"
          label="Ciudad de origen"
          name="origen"
          value={form.origen}
          onChange={handleChange}
          error={errors.origen}
          placeholder="Lima - Ate Vitarte"
          leftIcon={<LocationIcon />}
          required
        />
        <Input
          id="carga-destino"
          label="Ciudad de destino"
          name="destino"
          value={form.destino}
          onChange={handleChange}
          error={errors.destino}
          placeholder="Arequipa - Cercado"
          leftIcon={<LocationIcon />}
          required
        />
      </div>

      {/* Tipo de mercancía */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="carga-tipo" className="text-sm font-medium text-neutral-700">
          Tipo de mercancía <span className="text-red-500">*</span>
        </label>
        <select
          id="carga-tipo"
          name="tipo_mercancia"
          value={form.tipo_mercancia}
          onChange={handleChange}
          className={[
            'w-full rounded-lg border px-3 py-2.5 text-sm text-neutral-900 bg-white outline-none',
            'transition-all duration-150 cursor-pointer',
            errors.tipo_mercancia
              ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
              : 'border-neutral-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100',
          ].join(' ')}
        >
          <option value="">Selecciona un tipo...</option>
          {TIPOS_MERCANCIA.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>

        {form.tipo_mercancia === 'Otro' && (
          <input
            id="carga-tipo-otro"
            name="tipo_mercancia_otro"
            value={otroTipo}
            onChange={handleOtroTipoChange}
            placeholder="Especifica el tipo de mercancía"
            maxLength={100}
            className={[
              'w-full rounded-lg border px-3 py-2.5 text-sm text-neutral-900 bg-white outline-none mt-1.5',
              'transition-all duration-150',
              errors.tipo_mercancia
                ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
                : 'border-neutral-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100',
            ].join(' ')}
          />
        )}

        {errors.tipo_mercancia && (
          <p className="text-xs text-red-500">⚠ {errors.tipo_mercancia}</p>
        )}
      </div>

      {/* Peso, Precio y Fecha */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input
          id="carga-peso"
          label="Peso (kg)"
          name="peso"
          type="number"
          min="0.1"
          step="0.1"
          value={form.peso || ''}
          onChange={handleChange}
          error={errors.peso}
          placeholder="1500"
          leftIcon={<WeightIcon />}
          required
        />
        <Input
          id="carga-precio"
          label="Precio (S/.)"
          name="precio"
          type="number"
          min="0"
          step="0.01"
          value={form.precio || ''}
          onChange={handleChange}
          error={errors.precio}
          placeholder="850.00"
          leftIcon={<MoneyIcon />}
          required
        />
        <Input
          id="carga-fecha"
          label="Fecha de recogida"
          name="fecha_carga"
          type="date"
          min={today()}
          value={form.fecha_carga}
          onChange={handleChange}
          error={errors.fecha_carga}
          leftIcon={<CalendarIcon />}
          required
        />
      </div>

      {/* Estado (solo en edición) */}
      {isEditing && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="carga-estado" className="text-sm font-medium text-neutral-700">
            Estado
          </label>
          <select
            id="carga-estado"
            name="estado"
            value={form.estado}
            onChange={handleChange}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm text-neutral-900 bg-white outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          >
            <option value="pendiente">Pendiente</option>
            <option value="activa">Activa</option>
          </select>
        </div>
      )}

      {/* Descripción */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="carga-descripcion" className="text-sm font-medium text-neutral-700">
          Descripción <span className="text-neutral-400 font-normal">(opcional)</span>
        </label>
        <textarea
          id="carga-descripcion"
          name="descripcion"
          value={form.descripcion ?? ''}
          onChange={handleChange}
          rows={3}
          placeholder="Detalles adicionales sobre la carga: embalaje, instrucciones especiales..."
          maxLength={1000}
          className={[
            'w-full rounded-lg border px-3 py-2.5 text-sm text-neutral-900 bg-white outline-none resize-none',
            'transition-all duration-150 placeholder:text-neutral-400',
            errors.descripcion
              ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
              : 'border-neutral-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100',
          ].join(' ')}
        />
        <p className="text-xs text-neutral-400 text-right">
          {(form.descripcion ?? '').length}/1000
        </p>
        {errors.descripcion && (
          <p className="text-xs text-red-500">⚠ {errors.descripcion}</p>
        )}
      </div>

      {/* Submit */}
      <div className="flex gap-3 pt-2">
        <Button
          id="carga-submit"
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isSaving}
          disabled={isSaving}
          className="flex-1 sm:flex-none sm:min-w-[180px]"
        >
          {isEditing ? 'Guardar cambios' : 'Publicar carga'}
        </Button>
      </div>
    </form>
  )
}

export default CargaForm
