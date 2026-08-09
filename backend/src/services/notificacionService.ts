/**
 * CargaYa — Servicio de Notificaciones
 *
 * Centro de notificaciones ligero: NO usa una tabla propia, agrega
 * en tiempo real señales que ya existen en el dominio:
 *  - Empresa:       postulaciones pendientes por revisar + mensajes de chat sin leer.
 *  - Transportista: resultado reciente de sus postulaciones (aceptada/rechazada) + mensajes sin leer.
 *
 * Al no depender de un flag "leído" propio, cada notificación desaparece
 * sola cuando el usuario resuelve la acción que la originó (acepta/rechaza
 * la postulación, o lee el mensaje en el chat).
 */

import * as PostulacionModel from '../models/Postulacion'
import * as ChatModel from '../models/Chat'
import type { UserRole } from '../types'

export type NotificacionTipo =
  | 'postulacion_pendiente'
  | 'postulacion_aceptada'
  | 'postulacion_rechazada'
  | 'mensaje'

export interface NotificacionItem {
  id:         string
  tipo:       NotificacionTipo
  titulo:     string
  mensaje:    string
  link:       string
  created_at: string
}

const RECENT_DAYS_POSTULACIONES = 7

export const getNotificaciones = async (
  userId: string,
  role: UserRole
): Promise<{ items: NotificacionItem[]; unreadCount: number }> => {
  const items: NotificacionItem[] = []

  // ── Mensajes de chat sin leer (ambos roles) ──────────────────
  const conversaciones = role !== 'admin'
    ? await ChatModel.findConversacionesByUser(userId, role)
    : []

  for (const c of conversaciones) {
    if (c.unread_count > 0) {
      items.push({
        id:         `mensaje-${c.id}`,
        tipo:       'mensaje',
        titulo:     `${c.partner_nombre}`,
        mensaje:    c.unread_count === 1
          ? c.ultimo_mensaje ?? 'Tienes un nuevo mensaje.'
          : `${c.unread_count} mensajes nuevos — ${c.ultimo_mensaje ?? ''}`.trim(),
        link:       `/dashboard/chat/${c.id}`,
        created_at: new Date(c.ultimo_mensaje_at ?? c.updated_at).toISOString(),
      })
    }
  }

  // ── Específico por rol ────────────────────────────────────────
  if (role === 'empresa') {
    const pendientes = await PostulacionModel.findPendientesByEmpresa(userId)
    for (const p of pendientes) {
      items.push({
        id:         `postulacion-${p.id}`,
        tipo:       'postulacion_pendiente',
        titulo:     'Nueva postulación',
        mensaje:    `${p.nombre_completo} se postuló para tu carga ${p.origen} → ${p.destino}.`,
        link:       `/dashboard/cargas/${p.carga_id}/editar`,
        created_at: new Date(p.created_at).toISOString(),
      })
    }
  } else if (role === 'transportista') {
    const misPostulaciones = await PostulacionModel.findByTransportista(userId)
    const desde = Date.now() - RECENT_DAYS_POSTULACIONES * 24 * 60 * 60 * 1000

    for (const p of misPostulaciones) {
      if (p.estado === 'pendiente') continue
      if (new Date(p.updated_at).getTime() < desde) continue

      items.push({
        id:         `postulacion-${p.id}`,
        tipo:       p.estado === 'aceptada' ? 'postulacion_aceptada' : 'postulacion_rechazada',
        titulo:     p.estado === 'aceptada' ? '¡Postulación aceptada!' : 'Postulación no seleccionada',
        mensaje:    p.estado === 'aceptada'
          ? `${p.empresa_nombre} te asignó la carga ${p.origen} → ${p.destino}.`
          : `${p.empresa_nombre} seleccionó a otro transportista para ${p.origen} → ${p.destino}.`,
        link:       p.estado === 'aceptada' ? `/dashboard/viajes` : `/dashboard/marketplace`,
        created_at: new Date(p.updated_at).toISOString(),
      })
    }
  }

  items.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  return {
    items:       items.slice(0, 20),
    unreadCount: items.length,
  }
}
