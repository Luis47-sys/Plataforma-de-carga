/**
 * CargaYa — Rutas de Chat v1
 */

import { Router } from 'express'
import { body, param } from 'express-validator'
import { authenticate } from '../../middleware/authenticate'
import { authorize }    from '../../middleware/authorize'
import { validate }     from '../../middleware/validate'
import * as chatController from '../../controllers/chatController'

const router = Router()

// Todas las rutas de chat requieren autenticación
router.use(authenticate)

// GET /api/v1/chat/unread-count
router.get('/unread-count', chatController.getUnreadCount)

// POST /api/v1/chat/conversaciones — la empresa inicia contacto con un transportista
router.post(
  '/conversaciones',
  authorize('empresa'),
  [
    body('carga_id').isUUID().withMessage('El ID de carga es requerido y debe ser un UUID válido.'),
    body('transportista_id').isUUID().withMessage('El ID de transportista es requerido y debe ser un UUID válido.'),
  ],
  validate,
  chatController.crearConversacion
)

// GET /api/v1/chat/conversaciones
router.get('/conversaciones', chatController.getMisConversaciones)

// GET /api/v1/chat/conversaciones/:id
router.get(
  '/conversaciones/:id',
  [param('id').isUUID().withMessage('ID de conversación inválido.')],
  validate,
  chatController.getConversacionDetail
)

// GET /api/v1/chat/conversaciones/:id/mensajes
router.get(
  '/conversaciones/:id/mensajes',
  [param('id').isUUID().withMessage('ID de conversación inválido.')],
  validate,
  chatController.getMensajes
)

// POST /api/v1/chat/conversaciones/:id/mensajes
router.post(
  '/conversaciones/:id/mensajes',
  [
    param('id').isUUID().withMessage('ID de conversación inválido.'),
    body('content').trim().notEmpty().withMessage('El mensaje no puede estar vacío.'),
    body('tipo').optional().isIn(['texto', 'imagen', 'documento', 'ubicacion', 'audio']).withMessage('Tipo de mensaje inválido.'),
  ],
  validate,
  chatController.sendMensaje
)

// PATCH /api/v1/chat/conversaciones/:id/lectura
router.patch(
  '/conversaciones/:id/lectura',
  [param('id').isUUID().withMessage('ID de conversación inválido.')],
  validate,
  chatController.markAsRead
)

export default router
