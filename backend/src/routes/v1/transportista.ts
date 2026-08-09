/**
 * CargaYa — Rutas v1: Vehículos, Rutas de Retorno, Perfil
 */

import { Router } from 'express'
import { body, param, query as qv } from 'express-validator'
import { authenticate } from '../../middleware/authenticate'
import { authorize }    from '../../middleware/authorize'
import { validate }     from '../../middleware/validate'
import * as ctrl from '../../controllers/transportistaController'

// ─── Sub-router vehículos ─────────────────────────────────────
export const vehiculosRouter = Router()
vehiculosRouter.use(authenticate)
vehiculosRouter.use(authorize('transportista'))

const uuidP = param('id').isUUID().withMessage('ID inválido.')

vehiculosRouter.get('/', ctrl.listVehiculos)

vehiculosRouter.post('/', [
  body('placa').trim().notEmpty().withMessage('La placa es requerida.').isLength({ max: 10 }),
  body('marca').trim().notEmpty().withMessage('La marca es requerida.').isLength({ max: 50 }),
  body('modelo').trim().notEmpty().withMessage('El modelo es requerido.').isLength({ max: 80 }),
  body('anio').isInt({ min: 1990, max: 2031 }).withMessage('Año inválido (1990–2031).').toInt(),
  body('color').optional().trim().isLength({ max: 40 }),
  body('tipo').isIn(['camion','camioneta','trailer','furgon','moto','otro']).withMessage('Tipo de vehículo inválido.'),
  body('capacidad_kg').isFloat({ gt: 0 }).withMessage('La capacidad debe ser mayor a 0 kg.').toFloat(),
  body('is_principal').optional().isBoolean().toBoolean(),
], validate, ctrl.createVehiculo)

vehiculosRouter.get('/:id', [uuidP], validate, ctrl.showVehiculo)

vehiculosRouter.put('/:id', [
  uuidP,
  body('marca').optional().trim().notEmpty().isLength({ max: 50 }),
  body('modelo').optional().trim().notEmpty().isLength({ max: 80 }),
  body('anio').optional({ checkFalsy: true }).isInt({ min: 1990, max: 2031 }).toInt(),
  body('color').optional().trim().isLength({ max: 40 }),
  body('tipo').optional().isIn(['camion','camioneta','trailer','furgon','moto','otro']),
  body('capacidad_kg').optional({ checkFalsy: true }).isFloat({ gt: 0 }).toFloat(),
  body('is_principal').optional().isBoolean().toBoolean(),
], validate, ctrl.updateVehiculo)

vehiculosRouter.delete('/:id', [uuidP], validate, ctrl.deleteVehiculo)

// ─── Sub-router rutas ─────────────────────────────────────────
export const rutasRouter = Router()
rutasRouter.use(authenticate)
rutasRouter.use(authorize('transportista'))

rutasRouter.get('/', [
  qv('estado').optional().isIn(['disponible','completado','cancelado']),
  qv('historial').optional().isBoolean(),
  qv('page').optional().isInt({ min: 1 }).toInt(),
  qv('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
], validate, ctrl.listRutas)

rutasRouter.post('/', [
  body('origen').trim().notEmpty().withMessage('El origen es requerido.').isLength({ max: 255 }),
  body('destino').trim().notEmpty().withMessage('El destino es requerido.').isLength({ max: 255 }),
  body('fecha_salida').isDate({ format: 'YYYY-MM-DD' }).withMessage('Fecha de salida inválida.'),
  body('fecha_llegada_est').optional().isDate({ format: 'YYYY-MM-DD' }).withMessage('Fecha de llegada inválida.'),
  body('capacidad_disponible_kg').isFloat({ gt: 0 }).withMessage('Capacidad debe ser mayor a 0 kg.').toFloat(),
  body('precio_por_kg').isFloat({ min: 0 }).withMessage('Precio por kg debe ser ≥ 0.').toFloat(),
  body('descripcion').optional().trim().isLength({ max: 1000 }),
  body('vehiculo_id').optional().isUUID().withMessage('vehiculo_id inválido.'),
], validate, ctrl.createRuta)

rutasRouter.get('/:id', [uuidP], validate, ctrl.showRuta)

rutasRouter.put('/:id', [
  uuidP,
  body('origen').optional().trim().notEmpty().isLength({ max: 255 }),
  body('destino').optional().trim().notEmpty().isLength({ max: 255 }),
  body('fecha_salida').optional({ checkFalsy: true }).isDate({ format: 'YYYY-MM-DD' }),
  body('fecha_llegada_est').optional({ nullable: true, checkFalsy: true }).isDate({ format: 'YYYY-MM-DD' }),
  body('capacidad_disponible_kg').optional({ checkFalsy: true }).isFloat({ gt: 0 }).toFloat(),
  body('precio_por_kg').optional({ checkFalsy: true }).isFloat({ min: 0 }).toFloat(),
  body('descripcion').optional().trim().isLength({ max: 1000 }),
  body('vehiculo_id').optional({ nullable: true, checkFalsy: true }).isUUID(),
  body('estado').optional().isIn(['disponible','completado','cancelado']),
], validate, ctrl.updateRuta)

rutasRouter.delete('/:id', [uuidP], validate, ctrl.deleteRuta)

// ─── Sub-router perfil ────────────────────────────────────────
export const perfilRouter = Router()
perfilRouter.use(authenticate)

perfilRouter.get('/descanso', ctrl.getDescansoInfo)

perfilRouter.put('/', [

  // Transportista fields
  body('nombre_completo').optional().trim().notEmpty().isLength({ max: 255 }),
  body('telefono').optional().trim().isLength({ max: 20 }),
  body('ciudad').optional().trim().isLength({ max: 100 }),
  body('licencia').optional().trim().isLength({ max: 20 }),
  // Empresa fields
  body('razon_social').optional().trim().notEmpty().isLength({ max: 255 }),
  body('descripcion').optional().trim().isLength({ max: 1000 }),
], validate, ctrl.updatePerfil)
