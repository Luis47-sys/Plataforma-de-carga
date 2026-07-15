/**
 * CargaYa — VehiculoForm
 * Formulario reutilizable para registrar y editar vehículos.
 */
import React, { useState, useEffect } from 'react'
import { Input, Button, Alert } from '@/components/common'
import type { CreateVehiculoPayload, VehiculoTipo } from '@/types'

interface VehiculoFormProps {
  initialData?:  Partial<CreateVehiculoPayload>
  onSubmit:      (data: CreateVehiculoPayload) => Promise<void>
  isEditing?:    boolean
  isSaving?:     boolean
  serverError?:  string | null
  onClearError?: () => void
}

const TIPOS: { value: VehiculoTipo; label: string; icon: string }[] = [
  { value: 'camion',    label: 'Camión',    icon: '🚚' },
  { value: 'camioneta', label: 'Camioneta', icon: '🛻' },
  { value: 'trailer',   label: 'Tráiler',   icon: '🚛' },
  { value: 'furgon',    label: 'Furgón',    icon: '🚐' },
  { value: 'moto',      label: 'Moto',      icon: '🏍️' },
  { value: 'otro',      label: 'Otro',      icon: '🚗' },
]

interface Errors { placa?: string; marca?: string; modelo?: string; anio?: string; capacidad_kg?: string; tipo?: string }

const CURRENT_YEAR = new Date().getFullYear()

const VehiculoForm: React.FC<VehiculoFormProps> = ({
  initialData, onSubmit, isEditing = false, isSaving = false, serverError, onClearError
}) => {
  const [form, setForm] = useState<CreateVehiculoPayload>({
    placa:        initialData?.placa        ?? '',
    marca:        initialData?.marca        ?? '',
    modelo:       initialData?.modelo       ?? '',
    anio:         initialData?.anio         ?? CURRENT_YEAR,
    color:        initialData?.color        ?? '',
    tipo:         initialData?.tipo         ?? 'camion',
    capacidad_kg: initialData?.capacidad_kg ?? 0,
    is_principal: initialData?.is_principal ?? true,
  })
  const [errors, setErrors] = useState<Errors>({})

  useEffect(() => {
    if (initialData?.placa) setForm(prev => ({ ...prev, ...initialData }))
  }, [initialData?.placa]) // eslint-disable-line

  const set = (key: keyof CreateVehiculoPayload, val: unknown) => {
    setForm(p => ({ ...p, [key]: val }))
    if (errors[key as keyof Errors]) setErrors(p => ({ ...p, [key]: undefined }))
    serverError && onClearError?.()
  }

  const validate = (): boolean => {
    const e: Errors = {}
    if (!form.placa.trim())   e.placa   = 'La placa es requerida.'
    if (!form.marca.trim())   e.marca   = 'La marca es requerida.'
    if (!form.modelo.trim())  e.modelo  = 'El modelo es requerido.'
    if (!form.tipo)           e.tipo    = 'El tipo es requerido.'
    if (!form.anio || form.anio < 1990 || form.anio > CURRENT_YEAR + 1)
      e.anio = `El año debe estar entre 1990 y ${CURRENT_YEAR + 1}.`
    if (!form.capacidad_kg || Number(form.capacidad_kg) <= 0)
      e.capacidad_kg = 'La capacidad debe ser mayor a 0 kg.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!validate()) return
    await onSubmit({ ...form, anio: Number(form.anio), capacidad_kg: Number(form.capacidad_kg) })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {serverError && <Alert variant="error" onClose={onClearError}>{serverError}</Alert>}

      {/* Tipo de vehículo */}
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-neutral-700">Tipo de vehículo <span className="text-red-500">*</span></label>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {TIPOS.map(t => (
            <button
              key={t.value} type="button"
              onClick={() => set('tipo', t.value)}
              className={[
                'flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 text-xs font-semibold transition-all',
                form.tipo === t.value
                  ? 'border-brand-500 bg-brand-50 text-brand-700'
                  : 'border-neutral-200 bg-white text-neutral-600 hover:border-brand-200',
              ].join(' ')}
            >
              <span className="text-2xl">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
        {errors.tipo && <p className="text-xs text-red-500">⚠ {errors.tipo}</p>}
      </div>

      {/* Placa y Año */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input id="v-placa" label="Placa" name="placa"
          value={form.placa} onChange={e => set('placa', e.target.value.toUpperCase())}
          error={errors.placa} placeholder="ABC-123"
          disabled={isEditing}
          required
        />
        <Input id="v-anio" label="Año" name="anio" type="number"
          min="1990" max={String(CURRENT_YEAR + 1)}
          value={form.anio || ''} onChange={e => set('anio', e.target.value)}
          error={errors.anio} placeholder={String(CURRENT_YEAR)} required
        />
      </div>

      {/* Marca y Modelo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input id="v-marca" label="Marca" name="marca"
          value={form.marca} onChange={e => set('marca', e.target.value)}
          error={errors.marca} placeholder="Volvo" required
        />
        <Input id="v-modelo" label="Modelo" name="modelo"
          value={form.modelo} onChange={e => set('modelo', e.target.value)}
          error={errors.modelo} placeholder="FH16" required
        />
      </div>

      {/* Capacidad y Color */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input id="v-capacidad" label="Capacidad máxima (kg)" name="capacidad_kg"
          type="number" min="1" step="0.1"
          value={form.capacidad_kg || ''} onChange={e => set('capacidad_kg', e.target.value)}
          error={errors.capacidad_kg} placeholder="20000" required
        />
        <Input id="v-color" label="Color (opcional)" name="color"
          value={form.color ?? ''} onChange={e => set('color', e.target.value)}
          placeholder="Blanco"
        />
      </div>

      {/* Principal */}
      <div className="flex items-center gap-3 p-4 bg-neutral-50 rounded-xl border border-neutral-100">
        <input
          id="v-principal" type="checkbox"
          checked={form.is_principal ?? true}
          onChange={e => set('is_principal', e.target.checked)}
          className="w-4 h-4 rounded accent-brand-600 cursor-pointer"
        />
        <div>
          <label htmlFor="v-principal" className="text-sm font-semibold text-neutral-800 cursor-pointer">
            Establecer como vehículo principal
          </label>
          <p className="text-xs text-neutral-400 mt-0.5">
            El vehículo principal aparece por defecto al publicar rutas.
          </p>
        </div>
      </div>

      <Button id="v-submit" type="submit" variant="primary" size="lg"
        isLoading={isSaving} disabled={isSaving}
        className="w-full sm:w-auto sm:min-w-[200px]">
        {isEditing ? 'Guardar cambios' : 'Registrar vehículo'}
      </Button>
    </form>
  )
}

export default VehiculoForm
