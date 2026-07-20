/**
 * CargaYa — Motor Inteligente de Recomendaciones (Strategy Pattern)
 *
 * Arquitectura modular:
 * - IRecommendationStrategy: Interfaz principal para estrategias de recomendación.
 * - GeolocationRecommendationStrategy: Algoritmo basado en geolocalización, Haversine y radio de búsqueda.
 * - Extensible: Diseñado para incorporar futuras estrategias basadas en IA/Machine Learning (AIPreferenceRecommendationStrategy).
 */

import { query } from '../config/database'
import type { Carga } from '../models/Carga'
import {
  geocodeLocation,
  haversineDistance,
  normalizeCityName,
} from './geocodingService'

export interface RecommendedCarga extends Carga {
  empresa_nombre: string
  distancia_km?: number
}

export interface RecommendationParams {
  origen?: string
  destino: string
  radius_km?: number
  tipo_mercancia?: string
  peso_max?: number
  precio_min?: number
  page?: number
  limit?: number
}

export interface RecommendationResult {
  matchType: 'exact' | 'recommended' | 'none'
  targetDestino: string
  radiusKm: number
  message: string
  data: RecommendedCarga[]
  total: number
  page: number
  limit: number
  totalPages: number
}

/**
 * Interfaz unificada para estrategias de recomendación.
 * Permite cambiar la implementación (Geolocalización, IA, Híbrida) sin modificar los controladores.
 */
export interface IRecommendationStrategy {
  name: string
  recommend(params: RecommendationParams): Promise<RecommendationResult>
}

// ─── Estrategia 1: Geolocalización + Haversine (Sprint 9) ─────

export class GeolocationRecommendationStrategy implements IRecommendationStrategy {
  name = 'GeolocationStrategy'
  defaultRadiusKm = 100

  async recommend(params: RecommendationParams): Promise<RecommendationResult> {
    const targetDestino = params.destino?.trim() || ''
    const radiusKm = Math.max(1, params.radius_km ?? this.defaultRadiusKm)
    const page = Math.max(1, params.page ?? 1)
    const limit = Math.min(50, params.limit ?? 10)

    if (!targetDestino) {
      return {
        matchType: 'none',
        targetDestino: '',
        radiusKm,
        message: 'Debe especificar un destino para buscar recomendaciones.',
        data: [],
        total: 0,
        page,
        limit,
        totalPages: 0,
      }
    }

    // 1. REGLA 1: Buscar coincidencias exactas primero
    const exactResult = await this.findExactMatches(params)
    if (exactResult.total > 0) {
      return {
        matchType: 'exact',
        targetDestino,
        radiusKm,
        message: `Se encontraron ${exactResult.total} cargas con coincidencia exacta a ${targetDestino}.`,
        data: exactResult.data,
        total: exactResult.total,
        page: exactResult.page,
        limit: exactResult.limit,
        totalPages: exactResult.totalPages,
      }
    }

    // 2. REGLA 2: No hay coincidencias exactas -> Geolocalización y recomendación por cercanía
    const targetCoords = await geocodeLocation(targetDestino)

    if (!targetCoords) {
      return {
        matchType: 'none',
        targetDestino,
        radiusKm,
        message: `No se encontró la ubicación geográfica de "${targetDestino}" ni cargas exactas.`,
        data: [],
        total: 0,
        page,
        limit,
        totalPages: 0,
      }
    }

    // Obtener todas las cargas activas
    const allActiveLoads = await this.getAllActiveLoads(params)

    // Geolocalizar y calcular distancia Haversine para cada carga
    const scoredLoads: RecommendedCarga[] = []

    for (const load of allActiveLoads) {
      const loadDestinoCoords = await geocodeLocation(load.destino)
      if (loadDestinoCoords) {
        const distKm = haversineDistance(
          targetCoords.lat,
          targetCoords.lng,
          loadDestinoCoords.lat,
          loadDestinoCoords.lng
        )

        // REGLA 3: Filtrar destinos que superen el radio configurable
        if (distKm <= radiusKm) {
          scoredLoads.push({
            ...load,
            distancia_km: distKm,
          })
        }
      }
    }

    // REGLA 4: Ordenar automáticamente por menor distancia (más cercano al más lejano)
    scoredLoads.sort((a, b) => (a.distancia_km ?? 0) - (b.distancia_km ?? 0))

    // Paginado en memoria del resultado recomendado
    const total = scoredLoads.length
    const totalPages = Math.ceil(total / limit)
    const offset = (page - 1) * limit
    const paginatedData = scoredLoads.slice(offset, offset + limit)

    const message =
      total > 0
        ? `No encontramos cargas exactamente hacia ${targetDestino}, pero estas opciones cercanas podrían interesarte.`
        : `No encontramos cargas cercanas hacia ${targetDestino} dentro del radio de ${radiusKm} km.`

    return {
      matchType: total > 0 ? 'recommended' : 'none',
      targetDestino,
      radiusKm,
      message,
      data: paginatedData,
      total,
      page,
      limit,
      totalPages,
    }
  }

  /**
   * Busca cargas activas con destino o coincidencia exacta a la ciudad buscada.
   */
  private async findExactMatches(params: RecommendationParams) {
    const page = Math.max(1, params.page ?? 1)
    const limit = Math.min(50, params.limit ?? 10)
    const offset = (page - 1) * limit

    const conditions: string[] = ["c.estado = 'activa'"]
    const sqlParams: unknown[] = []
    let paramIdx = 1

    const normalizedDestino = normalizeCityName(params.destino)
    conditions.push(`c.destino ILIKE $${paramIdx}`)
    sqlParams.push(`%${normalizedDestino}%`)
    paramIdx++

    if (params.origen) {
      const normalizedOrigen = normalizeCityName(params.origen)
      conditions.push(`c.origen ILIKE $${paramIdx}`)
      sqlParams.push(`%${normalizedOrigen}%`)
      paramIdx++
    }
    if (params.tipo_mercancia) {
      conditions.push(`c.tipo_mercancia ILIKE $${paramIdx}`)
      sqlParams.push(`%${params.tipo_mercancia}%`)
      paramIdx++
    }
    if (params.peso_max) {
      conditions.push(`c.peso <= $${paramIdx}`)
      sqlParams.push(params.peso_max)
      paramIdx++
    }
    if (params.precio_min) {
      conditions.push(`c.precio >= $${paramIdx}`)
      sqlParams.push(params.precio_min)
      paramIdx++
    }

    const where = conditions.join(' AND ')

    const countRes = await query<{ count: string }>(
      `SELECT COUNT(*) AS count 
       FROM cargas c 
       JOIN empresa_profiles ep ON c.empresa_id = ep.user_id 
       WHERE ${where}`,
      sqlParams
    )
    const total = parseInt(countRes.rows[0]?.count ?? '0', 10)

    const dataRes = await query<RecommendedCarga>(
      `SELECT c.*, ep.razon_social AS empresa_nombre
       FROM cargas c
       JOIN empresa_profiles ep ON c.empresa_id = ep.user_id
       WHERE ${where}
       ORDER BY c.created_at DESC
       LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`,
      [...sqlParams, limit, offset]
    )

    return {
      data: dataRes.rows,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }
  }

  /**
   * Obtiene las cargas activas elegibles para la evaluación de distancia.
   */
  private async getAllActiveLoads(params: RecommendationParams): Promise<RecommendedCarga[]> {
    const conditions: string[] = ["c.estado = 'activa'"]
    const sqlParams: unknown[] = []
    let paramIdx = 1

    if (params.origen) {
      const normalizedOrigen = normalizeCityName(params.origen)
      conditions.push(`c.origen ILIKE $${paramIdx}`)
      sqlParams.push(`%${normalizedOrigen}%`)
      paramIdx++
    }
    if (params.tipo_mercancia) {
      conditions.push(`c.tipo_mercancia ILIKE $${paramIdx}`)
      sqlParams.push(`%${params.tipo_mercancia}%`)
      paramIdx++
    }
    if (params.peso_max) {
      conditions.push(`c.peso <= $${paramIdx}`)
      sqlParams.push(params.peso_max)
      paramIdx++
    }
    if (params.precio_min) {
      conditions.push(`c.precio >= $${paramIdx}`)
      sqlParams.push(params.precio_min)
      paramIdx++
    }

    const where = conditions.join(' AND ')

    const dataRes = await query<RecommendedCarga>(
      `SELECT c.*, ep.razon_social AS empresa_nombre
       FROM cargas c
       JOIN empresa_profiles ep ON c.empresa_id = ep.user_id
       WHERE ${where}
       ORDER BY c.created_at DESC
       LIMIT 100`, // Límite de seguridad para evaluación de geolocalización
      sqlParams
    )

    return dataRes.rows
  }
}

// ─── Estrategia 2: IA Futurible (Placeholder para Machine Learning) ─
/**
 * Futura implementación que utilizará modelos predictivos de recomendación
 * (ej. TensorFlow.js / Python API / IA basada en historial de postulaciones).
 */
export class AIPreferenceRecommendationStrategy implements IRecommendationStrategy {
  name = 'AIPreferenceStrategy'

  async recommend(_params: RecommendationParams): Promise<RecommendationResult> {
    throw new Error('Estrategia de Inteligencia Artificial aún no implementada. Utilizar GeolocationStrategy.')
  }
}

// ─── Servicio Contextual del Motor de Recomendaciones ─────────

export class RecommendationEngineService {
  private strategy: IRecommendationStrategy

  constructor(strategy?: IRecommendationStrategy) {
    this.strategy = strategy ?? new GeolocationRecommendationStrategy()
  }

  setStrategy(strategy: IRecommendationStrategy) {
    this.strategy = strategy
  }

  getStrategyName(): string {
    return this.strategy.name
  }

  async getRecommendations(params: RecommendationParams): Promise<RecommendationResult> {
    return this.strategy.recommend(params)
  }
}

// Instancia singleton por defecto
export const defaultRecommendationEngine = new RecommendationEngineService()
