/**
 * CargaYa — Modelo Dashboard Ejecutivo
 *
 * DAO para la agregación de métricas, estadísticas, rankings y resúmenes operativos en PostgreSQL.
 */

import { query } from '../config/database'

export type PeriodoFiltro = 'hoy' | '7d' | '30d' | 'mes' | 'anio' | 'todos'

export interface DashboardKpis {
  total_ingresos:           number
  viajes_activos:           number
  viajes_completados:       number
  viajes_cancelados:        number
  transportistas_activos:   number
  empresas_activas:         number
  cargas_publicadas:        number
  cargas_completadas:       number
  cargas_pendientes:        number
  total_postulaciones:      number
  transportistas_descansando: number
}

export interface ResumenOperativo {
  viajes_en_transito:        number
  viajes_finalizados_hoy:    number
  nuevas_cargas_hoy:         number
  nuevos_transportistas_hoy: number
  nuevas_empresas_hoy:       number
  transportistas_descansando: number
}


export interface SerieItem {
  label: string
  valor: number
}

export interface RankingTransportista {
  id:                 string
  nombre:             string
  email:              string
  viajes_completados: number
  ingresos_generados: number
  calificacion:       number
}

export interface RankingEmpresa {
  id:                 string
  nombre:             string
  email:              string
  cargas_publicadas:  number
  cargas_completadas: number
  total_invertido:    number
}

export interface DashboardEjecutivoData {
  periodo:                    PeriodoFiltro
  kpis:                       DashboardKpis
  resumen_operativo:          ResumenOperativo
  viajes_por_estado:          SerieItem[]
  cargas_por_estado:          SerieItem[]
  cargas_por_mes:             SerieItem[]
  viajes_completados_por_mes: SerieItem[]
  ingresos_por_mes:           SerieItem[]
  crecimiento_usuarios:       SerieItem[]
  top_transportistas:         RankingTransportista[]
  top_empresas:               RankingEmpresa[]
}

// ─── Helper de filtro temporal SQL ───────────────────────────
const getDateCondition = (field: string, periodo: PeriodoFiltro): string => {
  switch (periodo) {
    case 'hoy':
      return `${field} >= CURRENT_DATE`
    case '7d':
      return `${field} >= NOW() - INTERVAL '7 days'`
    case '30d':
      return `${field} >= NOW() - INTERVAL '30 days'`
    case 'mes':
      return `${field} >= DATE_TRUNC('month', CURRENT_DATE)`
    case 'anio':
      return `${field} >= DATE_TRUNC('year', CURRENT_DATE)`
    case 'todos':
    default:
      return '1=1'
  }
}

// ─── Queries ──────────────────────────────────────────────────

/**
 * Obtiene los 10 KPIs principales calculados en tiempo real.
 */
export const getKpis = async (periodo: PeriodoFiltro): Promise<DashboardKpis> => {
  const cargaCond = getDateCondition('c.created_at', periodo)
  const viajeCond = getDateCondition('v.created_at', periodo)
  const userCond  = getDateCondition('u.created_at', periodo)

  const sql = `
    SELECT
      COALESCE((
        SELECT SUM(c.precio) 
        FROM cargas c 
        WHERE c.estado = 'completada' AND ${cargaCond}
      ), 0)::float AS total_ingresos,

      (
        SELECT COUNT(*)::int 
        FROM viajes v 
        WHERE v.estado IN ('asignada', 'en_transito') AND ${viajeCond}
      ) AS viajes_activos,

      (
        SELECT COUNT(*)::int 
        FROM viajes v 
        WHERE v.estado = 'completada' AND ${viajeCond}
      ) AS viajes_completados,

      (
        SELECT COUNT(*)::int 
        FROM viajes v 
        WHERE v.estado = 'cancelada' AND ${viajeCond}
      ) AS viajes_cancelados,

      (
        SELECT COUNT(*)::int 
        FROM users u 
        WHERE u.role = 'transportista' AND u.is_active = TRUE AND ${userCond}
      ) AS transportistas_activos,

      (
        SELECT COUNT(*)::int 
        FROM users u 
        WHERE u.role = 'empresa' AND u.is_active = TRUE AND ${userCond}
      ) AS empresas_activas,

      (
        SELECT COUNT(*)::int 
        FROM cargas c 
        WHERE ${cargaCond}
      ) AS cargas_publicadas,

      (
        SELECT COUNT(*)::int 
        FROM cargas c 
        WHERE c.estado = 'completada' AND ${cargaCond}
      ) AS cargas_completadas,

      (
        SELECT COUNT(*)::int 
        FROM cargas c 
        WHERE c.estado = 'activa' AND ${cargaCond}
      ) AS cargas_pendientes,

      (
        SELECT COUNT(*)::int 
        FROM postulaciones p 
        WHERE ${getDateCondition('p.created_at', periodo)}
      ) AS total_postulaciones,

      (
        SELECT COUNT(*)::int 
        FROM transportista_profiles tp
        WHERE tp.estado = 'descansando' AND (tp.descanso_fin_at IS NULL OR NOW() < tp.descanso_fin_at)
      ) AS transportistas_descansando
  `

  const result = await query<DashboardKpis>(sql)
  const row = result.rows[0]!

  return {
    total_ingresos:           row.total_ingresos ?? 0,
    viajes_activos:           row.viajes_activos ?? 0,
    viajes_completados:       row.viajes_completados ?? 0,
    viajes_cancelados:        row.viajes_cancelados ?? 0,
    transportistas_activos:   row.transportistas_activos ?? 0,
    empresas_activas:         row.empresas_activas ?? 0,
    cargas_publicadas:        row.cargas_publicadas ?? 0,
    cargas_completadas:       row.cargas_completadas ?? 0,
    cargas_pendientes:        row.cargas_pendientes ?? 0,
    total_postulaciones:      row.total_postulaciones ?? 0,
    transportistas_descansando: row.transportistas_descansando ?? 0,
  }
}

/**
 * Obtiene el Resumen Operativo del día actual.
 */
export const getResumenOperativo = async (): Promise<ResumenOperativo> => {
  const sql = `
    SELECT
      (SELECT COUNT(*)::int FROM viajes WHERE estado = 'en_transito') AS viajes_en_transito,
      (SELECT COUNT(*)::int FROM viajes WHERE estado = 'completada' AND updated_at >= CURRENT_DATE) AS viajes_finalizados_hoy,
      (SELECT COUNT(*)::int FROM cargas WHERE created_at >= CURRENT_DATE) AS nuevas_cargas_hoy,
      (SELECT COUNT(*)::int FROM users WHERE role = 'transportista' AND created_at >= CURRENT_DATE) AS nuevos_transportistas_hoy,
      (SELECT COUNT(*)::int FROM users WHERE role = 'empresa' AND created_at >= CURRENT_DATE) AS nuevas_empresas_hoy,
      (SELECT COUNT(*)::int FROM transportista_profiles WHERE estado = 'descansando' AND (descanso_fin_at IS NULL OR NOW() < descanso_fin_at)) AS transportistas_descansando
  `
  const result = await query<ResumenOperativo>(sql)
  return result.rows[0]!
}


/**
 * Obtiene distribuciones por estado y series mensuales para gráficos.
 */
export const getSeriesEstadisticas = async (periodo: PeriodoFiltro) => {
  const cargaCond = getDateCondition('created_at', periodo)
  const viajeCond = getDateCondition('created_at', periodo)

  // 1. Viajes por estado
  const sqlViajesEstado = `
    SELECT estado AS label, COUNT(*)::int AS valor
    FROM viajes
    WHERE ${viajeCond}
    GROUP BY estado
    ORDER BY valor DESC
  `

  // 2. Cargas por estado
  const sqlCargasEstado = `
    SELECT estado AS label, COUNT(*)::int AS valor
    FROM cargas
    WHERE ${cargaCond}
    GROUP BY estado
    ORDER BY valor DESC
  `

  // 3. Cargas por mes (últimos 6 meses)
  const sqlCargasMes = `
    SELECT 
      TO_CHAR(DATE_TRUNC('month', created_at), 'Mon YY') AS label,
      COUNT(*)::int AS valor
    FROM cargas
    GROUP BY DATE_TRUNC('month', created_at)
    ORDER BY DATE_TRUNC('month', created_at) ASC
    LIMIT 6
  `

  // 4. Viajes completados por mes
  const sqlViajesMes = `
    SELECT 
      TO_CHAR(DATE_TRUNC('month', updated_at), 'Mon YY') AS label,
      COUNT(*)::int AS valor
    FROM viajes
    WHERE estado = 'completada'
    GROUP BY DATE_TRUNC('month', updated_at)
    ORDER BY DATE_TRUNC('month', updated_at) ASC
    LIMIT 6
  `

  // 5. Ingresos por mes (S/)
  const sqlIngresosMes = `
    SELECT 
      TO_CHAR(DATE_TRUNC('month', created_at), 'Mon YY') AS label,
      COALESCE(SUM(precio), 0)::float AS valor
    FROM cargas
    WHERE estado = 'completada'
    GROUP BY DATE_TRUNC('month', created_at)
    ORDER BY DATE_TRUNC('month', created_at) ASC
    LIMIT 6
  `

  // 6. Crecimiento de usuarios por mes
  const sqlCrecimientoUsuarios = `
    SELECT 
      TO_CHAR(DATE_TRUNC('month', created_at), 'Mon YY') AS label,
      COUNT(*)::int AS valor
    FROM users
    GROUP BY DATE_TRUNC('month', created_at)
    ORDER BY DATE_TRUNC('month', created_at) ASC
    LIMIT 6
  `

  const [viajesEstado, cargasEstado, cargasMes, viajesMes, ingresosMes, crecimientoUsers] = await Promise.all([
    query<SerieItem>(sqlViajesEstado),
    query<SerieItem>(sqlCargasEstado),
    query<SerieItem>(sqlCargasMes),
    query<SerieItem>(sqlViajesMes),
    query<SerieItem>(sqlIngresosMes),
    query<SerieItem>(sqlCrecimientoUsuarios),
  ])

  return {
    viajes_por_estado:          viajesEstado.rows,
    cargas_por_estado:          cargasEstado.rows,
    cargas_por_mes:             cargasMes.rows,
    viajes_completados_por_mes: viajesMes.rows,
    ingresos_por_mes:           ingresosMes.rows,
    crecimiento_usuarios:       crecimientoUsers.rows,
  }
}

/**
 * Obtiene los Rankings Top 10 de Transportistas y Empresas.
 */
export const getRankings = async (): Promise<{
  top_transportistas: RankingTransportista[]
  top_empresas: RankingEmpresa[]
}> => {
  const sqlTransportistas = `
    SELECT 
      ut.id,
      tp.nombre_completo AS nombre,
      ut.email,
      COUNT(v.id)::int AS viajes_completados,
      COALESCE(SUM(c.precio), 0)::float AS ingresos_generados,
      5.0::float AS calificacion
    FROM users ut
    JOIN transportista_profiles tp ON ut.id = tp.user_id
    LEFT JOIN viajes v ON ut.id = v.transportista_id AND v.estado = 'completada'
    LEFT JOIN cargas c ON v.carga_id = c.id
    WHERE ut.role = 'transportista'
    GROUP BY ut.id, tp.nombre_completo, ut.email
    ORDER BY viajes_completados DESC, ingresos_generados DESC
    LIMIT 10
  `

  const sqlEmpresas = `
    SELECT 
      ue.id,
      ep.razon_social AS nombre,
      ue.email,
      COUNT(c.id)::int AS cargas_publicadas,
      COUNT(CASE WHEN c.estado = 'completada' THEN 1 END)::int AS cargas_completadas,
      COALESCE(SUM(CASE WHEN c.estado = 'completada' THEN c.precio END), 0)::float AS total_invertido
    FROM users ue
    JOIN empresa_profiles ep ON ue.id = ep.user_id
    LEFT JOIN cargas c ON ue.id = c.empresa_id
    WHERE ue.role = 'empresa'
    GROUP BY ue.id, ep.razon_social, ue.email
    ORDER BY cargas_publicadas DESC, cargas_completadas DESC
    LIMIT 10
  `

  const [resTrans, resEmp] = await Promise.all([
    query<RankingTransportista>(sqlTransportistas),
    query<RankingEmpresa>(sqlEmpresas),
  ])

  return {
    top_transportistas: resTrans.rows,
    top_empresas:       resEmp.rows,
  }
}
