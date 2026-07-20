/**
 * CargaYa — Modelo Chat (Conversaciones y Mensajes)
 *
 * DAO para las tablas `conversaciones` y `mensajes`.
 */

import { query } from '../config/database'

export type MensajeTipo = 'texto' | 'imagen' | 'documento' | 'ubicacion' | 'audio'

export interface Conversacion {
  id:               string
  carga_id:         string
  viaje_id:         string | null
  empresa_id:       string
  transportista_id: string
  created_at:       Date
  updated_at:       Date
}

export interface ConversacionConDetalles extends Conversacion {
  // Datos de la Carga y Estado del Viaje
  origen:                 string
  destino:                string
  tipo_mercancia:         string
  carga_estado:           string
  viaje_estado:           string | null
  // Interlocutor (nombre, avatar/email, rol)
  partner_id:             string
  partner_nombre:         string
  partner_email:          string
  partner_role:           'empresa' | 'transportista'
  // Último mensaje y unread count
  ultimo_mensaje:         string | null
  ultimo_mensaje_at:      Date | null
  unread_count:           number
}

export interface Mensaje {
  id:              string
  conversacion_id: string
  sender_id:       string
  content:         string
  tipo:            MensajeTipo
  leido:           boolean
  created_at:      Date
}

// ─── Queries de Conversación ──────────────────────────────────

/**
 * Busca o crea una conversación para una carga asignada.
 */
export const findOrCreateConversacion = async (
  cargaId: string,
  viajeId: string | null,
  empresaId: string,
  transportistaId: string
): Promise<Conversacion> => {
  const check = await query<Conversacion>(
    'SELECT * FROM conversaciones WHERE carga_id = $1',
    [cargaId]
  )
  if (check.rows.length > 0) {
    return check.rows[0]!
  }

  const result = await query<Conversacion>(
    `INSERT INTO conversaciones (carga_id, viaje_id, empresa_id, transportista_id)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (carga_id) DO UPDATE SET updated_at = NOW()
     RETURNING *`,
    [cargaId, viajeId, empresaId, transportistaId]
  )
  return result.rows[0]!
}

/**
 * Obtiene todas las conversaciones de un usuario (sea Empresa o Transportista)
 * calculando el último mensaje y el número de mensajes no leídos.
 */
export const findConversacionesByUser = async (
  userId: string,
  role: 'empresa' | 'transportista' | 'admin'
): Promise<ConversacionConDetalles[]> => {
  const isEmpresa = role === 'empresa'

  const sql = `
    SELECT 
      cv.*,
      c.origen, c.destino, c.tipo_mercancia, c.estado AS carga_estado,
      v.estado AS viaje_estado,
      
      -- Datos del interlocutor
      ${isEmpresa ? 'ut.id' : 'ue.id'} AS partner_id,
      ${isEmpresa ? 'tp.nombre_completo' : 'ep.razon_social'} AS partner_nombre,
      ${isEmpresa ? 'ut.email' : 'ue.email'} AS partner_email,
      '${isEmpresa ? 'transportista' : 'empresa'}' AS partner_role,

      -- Último mensaje
      (
        SELECT m.content 
        FROM mensajes m 
        WHERE m.conversacion_id = cv.id 
        ORDER BY m.created_at DESC 
        LIMIT 1
      ) AS ultimo_mensaje,

      (
        SELECT m.created_at 
        FROM mensajes m 
        WHERE m.conversacion_id = cv.id 
        ORDER BY m.created_at DESC 
        LIMIT 1
      ) AS ultimo_mensaje_at,

      -- Mensajes no leídos para el usuario actual
      (
        SELECT COUNT(*)::int 
        FROM mensajes m 
        WHERE m.conversacion_id = cv.id 
          AND m.sender_id <> $1 
          AND m.leido = FALSE
      ) AS unread_count

    FROM conversaciones cv
    JOIN cargas c ON cv.carga_id = c.id
    LEFT JOIN viajes v ON cv.viaje_id = v.id
    JOIN users ue ON cv.empresa_id = ue.id
    JOIN empresa_profiles ep ON ue.id = ep.user_id
    JOIN users ut ON cv.transportista_id = ut.id
    JOIN transportista_profiles tp ON ut.id = tp.user_id
    WHERE ${isEmpresa ? 'cv.empresa_id = $1' : 'cv.transportista_id = $1'}
    ORDER BY COALESCE(
      (SELECT m.created_at FROM mensajes m WHERE m.conversacion_id = cv.id ORDER BY m.created_at DESC LIMIT 1),
      cv.created_at
    ) DESC
  `

  const result = await query<ConversacionConDetalles>(sql, [userId])
  return result.rows
}

/**
 * Obtiene el detalle completo de una conversación por ID.
 */
export const findConversacionById = async (
  conversacionId: string,
  userId: string
): Promise<ConversacionConDetalles | null> => {
  const check = await query<Conversacion>(
    'SELECT * FROM conversaciones WHERE id = $1',
    [conversacionId]
  )
  if (check.rows.length === 0) return null

  const conv = check.rows[0]!
  const isEmpresa = conv.empresa_id === userId

  const sql = `
    SELECT 
      cv.*,
      c.origen, c.destino, c.tipo_mercancia, c.estado AS carga_estado,
      v.estado AS viaje_estado,
      
      ${isEmpresa ? 'ut.id' : 'ue.id'} AS partner_id,
      ${isEmpresa ? 'tp.nombre_completo' : 'ep.razon_social'} AS partner_nombre,
      ${isEmpresa ? 'ut.email' : 'ue.email'} AS partner_email,
      '${isEmpresa ? 'transportista' : 'empresa'}' AS partner_role,

      (
        SELECT m.content FROM mensajes m WHERE m.conversacion_id = cv.id ORDER BY m.created_at DESC LIMIT 1
      ) AS ultimo_mensaje,
      (
        SELECT m.created_at FROM mensajes m WHERE m.conversacion_id = cv.id ORDER BY m.created_at DESC LIMIT 1
      ) AS ultimo_mensaje_at,
      (
        SELECT COUNT(*)::int FROM mensajes m WHERE m.conversacion_id = cv.id AND m.sender_id <> $1 AND m.leido = FALSE
      ) AS unread_count

    FROM conversaciones cv
    JOIN cargas c ON cv.carga_id = c.id
    LEFT JOIN viajes v ON cv.viaje_id = v.id
    JOIN users ue ON cv.empresa_id = ue.id
    JOIN empresa_profiles ep ON ue.id = ep.user_id
    JOIN users ut ON cv.transportista_id = ut.id
    JOIN transportista_profiles tp ON ut.id = tp.user_id
    WHERE cv.id = $2
  `

  const result = await query<ConversacionConDetalles>(sql, [userId, conversacionId])
  return result.rows[0] ?? null
}

// ─── Queries de Mensajes ──────────────────────────────────────

/**
 * Obtiene los mensajes ordenados cronológicamente de una conversación.
 */
export const getMensajesByConversacion = async (conversacionId: string): Promise<Mensaje[]> => {
  const result = await query<Mensaje>(
    `SELECT * FROM mensajes 
     WHERE conversacion_id = $1 
     ORDER BY created_at ASC`,
    [conversacionId]
  )
  return result.rows
}

/**
 * Registra un nuevo mensaje en la conversación y actualiza el timestamp de la conversación.
 */
export const createMensaje = async (
  conversacionId: string,
  senderId: string,
  content: string,
  tipo: MensajeTipo = 'texto'
): Promise<Mensaje> => {
  const result = await query<Mensaje>(
    `INSERT INTO mensajes (conversacion_id, sender_id, content, tipo)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [conversacionId, senderId, content, tipo]
  )

  // Actualizar updated_at en la conversación
  await query(
    `UPDATE conversaciones SET updated_at = NOW() WHERE id = $1`,
    [conversacionId]
  )

  return result.rows[0]!
}

/**
 * Marca como leídos los mensajes enviados por el otro participante en una conversación.
 */
export const marcarMensajesComoLeidos = async (
  conversacionId: string,
  readerUserId: string
): Promise<number> => {
  const result = await query(
    `UPDATE mensajes 
     SET leido = TRUE 
     WHERE conversacion_id = $1 AND sender_id <> $2 AND leido = FALSE`,
    [conversacionId, readerUserId]
  )
  return result.rowCount ?? 0
}

/**
 * Cuenta el total global de mensajes no leídos para un usuario en todas sus conversaciones.
 */
export const countUnreadMensajes = async (userId: string): Promise<number> => {
  const result = await query<{ unread: string }>(
    `SELECT COUNT(*)::int AS unread
     FROM mensajes m
     JOIN conversaciones cv ON m.conversacion_id = cv.id
     WHERE (cv.empresa_id = $1 OR cv.transportista_id = $1)
       AND m.sender_id <> $1
       AND m.leido = FALSE`,
    [userId]
  )
  return parseInt(result.rows[0]?.unread ?? '0', 10)
}
