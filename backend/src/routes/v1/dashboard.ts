/**
 * CargaYa — Rutas del Dashboard Ejecutivo v1
 */

import { Router } from 'express'
import { authenticate } from '../../middleware/authenticate'
import { authorize }    from '../../middleware/authorize'
import * as dashboardController from '../../controllers/dashboardController'

const router = Router()

router.use(authenticate)

// GET /api/v1/dashboard/ejecutivo — métricas agregadas de TODA la plataforma
// (todas las empresas y transportistas). Es un panel de administración,
// no el resumen de una cuenta individual — solo admin.
router.get('/ejecutivo', authorize('admin'), dashboardController.getDashboardEjecutivo)

// GET /api/v1/dashboard/empresa — KPIs reales del panel de empresa
router.get('/empresa', authorize('empresa'), dashboardController.getResumenEmpresa)

// GET /api/v1/dashboard/transportista — KPIs reales del panel de transportista
router.get('/transportista', authorize('transportista'), dashboardController.getResumenTransportista)

export default router
