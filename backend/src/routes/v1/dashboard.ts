/**
 * CargaYa — Rutas del Dashboard Ejecutivo v1
 */

import { Router } from 'express'
import { authenticate } from '../../middleware/authenticate'
import * as dashboardController from '../../controllers/dashboardController'

const router = Router()

// Requiere usuario autenticado (Admin, Empresa o Transportista)
router.use(authenticate)

// GET /api/v1/dashboard/ejecutivo
router.get('/ejecutivo', dashboardController.getDashboardEjecutivo)

export default router
