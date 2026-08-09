/**
 * CargaYa — Modelo Viaje
 *
 * DAO para la tabla `viajes`.
 */

import { query } from '../config/database'

export type ViajeEstado = 'asignada' | 'en_transito' | 'completada' | 'cancelada'

export interface Viaje {
  id:               string
  carga_id:         string
  transportista_id: string
  empresa_id:       string
  estado:           ViajeEstado
  latitud_actual:   number | null
  longitud_actual:  number | null
  iniciado_at:      Date | null
  completado_at:    Date | null
  created_at:       Date
  updated_at:       Date
}

export interface ViajeConDetalles extends Viaje {
  // Datos de la Carga
  origen:                 string
  destino:                string
  peso:                   number
  tipo_mercancia:         string
  precio:                 number
  fecha_carga:            string
  descripcion:            string | null
  // Datos de la Empresa
  empresa_nombre:         string
  empresa_email:          string
  // Datos del Transportista y Vehículo
  transportista_nombre:   string
  transportista_dni:      string
  transportista_telefono: string | null
  transportista_licencia: string | null
}

// ─── Queries ──────────────────────────────────────────────────

/**
 * Registra un nuevo viaje al asignar una carga.
 */
export const createViaje = async (
  cargaId: string,
  transportistaId: string,
  empresaId: string
): Promise<Viaje> => {
  const result = await query<Viaje>(
    `INSERT INTO viajes (carga_id, transportista_id, empresa_id, estado)
     VALUES ($1, $2, $3, 'asignada')
     ON CONFLICT (carga_id) DO UPDATE SET
       transportista_id = EXCLUDED.transportista_id,
       estado = 'asignada',
       updated_at = NOW()
     RETURNING *`,
    [cargaId, transportistaId, empresaId]
  )
  return result.rows[0]!
}

/**
 * Obtiene el detalle completo de un viaje por ID.
 */
export const findById = async (id: string): Promise<ViajeConDetalles | null> => {
  const result = await query<ViajeConDetalles>(
    `SELECT v.*,
            c.origen, c.destino, c.peso, c.tipo_mercancia, c.precio, c.fecha_carga, c.descripcion,
            ep.razon_social AS empresa_nombre, ue.email AS empresa_email,
            tp.nombre_completo AS transportista_nombre, tp.dni AS transportista_dni,
            tp.telefono AS transportista_telefono, tp.licencia AS transportista_licencia
     FROM viajes v
     JOIN cargas c ON v.carga_id = c.id
     JOIN users ue ON v.empresa_id = ue.id
     JOIN empresa_profiles ep ON ue.id = ep.user_id
     JOIN users ut ON v.transportista_id = ut.id
     JOIN transportista_profiles tp ON ut.id = tp.user_id
     WHERE v.id = $1`,
    [id]
  )
  return result.rows[0] ?? null
}

/**
 * Busca viajes asignados a un transportista (separando activos de completados/cancelados si se requiere).
 */
export const findByTransportista = async (
  transportistaId: string,
  isHistory = false
): Promise<ViajeConDetalles[]> => {
  const estadoFilter = isHistory
    ? "v.estado IN ('completada', 'cancelada')"
    : "v.estado IN ('asignada', 'en_transito')"

  const result = await query<ViajeConDetalles>(
    `SELECT v.*,
            c.origen, c.destino, c.peso, c.tipo_mercancia, c.precio, c.fecha_carga, c.descripcion,
            ep.razon_social AS empresa_nombre, ue.email AS empresa_email,
            tp.nombre_completo AS transportista_nombre, tp.dni AS transportista_dni,
            tp.telefono AS transportista_telefono, tp.licencia AS transportista_licencia
     FROM viajes v
     JOIN cargas c ON v.carga_id = c.id
     JOIN users ue ON v.empresa_id = ue.id
     JOIN empresa_profiles ep ON ue.id = ep.user_id
     JOIN users ut ON v.transportista_id = ut.id
     JOIN transportista_profiles tp ON ut.id = tp.user_id
     WHERE v.transportista_id = $1 AND ${estadoFilter}
     ORDER BY v.updated_at DESC`,
    [transportistaId]
  )
  return result.rows
}

/**
 * Busca viajes asociados a las cargas de una empresa.
 */
export const findByEmpresa = async (
  empresaId: string,
  isHistory = false
): Promise<ViajeConDetalles[]> => {
  const estadoFilter = isHistory
    ? "v.estado IN ('completada', 'cancelada')"
    : "v.estado IN ('asignada', 'en_transito')"

  const result = await query<ViajeConDetalles>(
    `SELECT v.*,
            c.origen, c.destino, c.peso, c.tipo_mercancia, c.precio, c.fecha_carga, c.descripcion,
            ep.razon_social AS empresa_nombre, ue.email AS empresa_email,
            tp.nombre_completo AS transportista_nombre, tp.dni AS transportista_dni,
            tp.telefono AS transportista_telefono, tp.licencia AS transportista_licencia
     FROM viajes v
     JOIN cargas c ON v.carga_id = c.id
     JOIN users ue ON v.empresa_id = ue.id
     JOIN empresa_profiles ep ON ue.id = ep.user_id
     JOIN users ut ON v.transportista_id = ut.id
     JOIN transportista_profiles tp ON ut.id = tp.user_id
     WHERE v.empresa_id = $1 AND ${estadoFilter}
     ORDER BY v.updated_at DESC`,
    [empresaId]
  )
  return result.rows
}

/**
 * Estadísticas de viajes de un transportista: en curso, completados y ganancias totales.
 */
export const getStatsByTransportista = async (
  transportistaId: string
): Promise<{ enCurso: number; completados: number; gananciasTotal: number }> => {
  const result = await query<{ en_curso: string; completados: string; ganancias_total: string | null }>(
    `SELECT
       COUNT(*) FILTER (WHERE v.estado IN ('asignada', 'en_transito'))::int AS en_curso,
       COUNT(*) FILTER (WHERE v.estado = 'completada')::int AS completados,
       COALESCE(SUM(c.precio) FILTER (WHERE v.estado = 'completada'), 0) AS ganancias_total
     FROM viajes v
     JOIN cargas c ON v.carga_id = c.id
     WHERE v.transportista_id = $1`,
    [transportistaId]
  )
  const row = result.rows[0]
  return {
    enCurso:        parseInt(row?.en_curso ?? '0', 10),
    completados:    parseInt(row?.completados ?? '0', 10),
    gananciasTotal: parseFloat(row?.ganancias_total ?? '0'),
  }
}

/**
 * Estadísticas de viajes de una empresa: cantidad completados y monto total pagado.
 */
export const getStatsByEmpresa = async (
  empresaId: string
): Promise<{ completados: number; gastoTotal: number }> => {
  const result = await query<{ completados: string; gasto_total: string | null }>(
    `SELECT COUNT(*)::int AS completados, COALESCE(SUM(c.precio), 0) AS gasto_total
     FROM viajes v
     JOIN cargas c ON v.carga_id = c.id
     WHERE v.empresa_id = $1 AND v.estado = 'completada'`,
    [empresaId]
  )
  const row = result.rows[0]
  return {
    completados: parseInt(row?.completados ?? '0', 10),
    gastoTotal:  parseFloat(row?.gasto_total ?? '0'),
  }
}

/**
 * Actualiza el estado de un viaje (sincronizando el estado de la tabla cargas).
 * Garantiza que solo el transportista asignado pueda actualizar.
 */
export const updateEstado = async (
  viajeId: string,
  transportistaId: string,
  nuevoEstado: ViajeEstado
): Promise<ViajeConDetalles | null> => {
  // 1. Verificar existencia y pertenencia
  const check = await query<{ carga_id: string; estado: ViajeEstado }>(
    `SELECT carga_id, estado FROM viajes WHERE id = $1 AND transportista_id = $2`,
    [viajeId, transportistaId]
  )
  if (check.rowCount === 0) return null

  const { carga_id: cargaId } = check.rows[0]!

  let extraSet = ''
  if (nuevoEstado === 'en_transito') {
    extraSet = ', iniciado_at = NOW()'
  } else if (nuevoEstado === 'completada' || nuevoEstado === 'cancelada') {
    extraSet = ', completado_at = NOW()'
  }

  // 2. Actualizar estado del viaje
  await query(
    `UPDATE viajes 
     SET estado = $1 ${extraSet}, updated_at = NOW() 
     WHERE id = $2 AND transportista_id = $3`,
    [nuevoEstado, viajeId, transportistaId]
  )

  // 3. Sincronizar estado en la tabla cargas
  await query(
    `UPDATE cargas SET estado = $1, updated_at = NOW() WHERE id = $2`,
    [nuevoEstado, cargaId]
  )

  return findById(viajeId)
}

/**
 * Actualiza las coordenadas GPS actuales del viaje.
 */
export const updateUbicacion = async (
  viajeId: string,
  transportistaId: string,
  lat: number,
  lng: number
): Promise<boolean> => {
  const result = await query(
    `UPDATE viajes 
     SET latitud_actual = $1, longitud_actual = $2, updated_at = NOW()
     WHERE id = $3 AND transportista_id = $4`,
    [lat, lng, viajeId, transportistaId]
  )
  return (result.rowCount ?? 0) > 0
}
