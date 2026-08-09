/**
 * CargaYa — Tipos base compartidos (Frontend)
 *
 * Este archivo define las interfaces y tipos TypeScript fundamentales
 * que serán utilizados a lo largo de toda la aplicación.
 *
 * IMPORTANTE: Solo tipos genéricos y de infraestructura aquí.
 * Los tipos de negocio (User, Carga, Ruta, etc.) se agregarán en
 * sus respectivos módulos durante sprints posteriores.
 */

// ─── API Response structure ───────────────────────────────────
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  errors?: Record<string, string[]>
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// ─── API Error ────────────────────────────────────────────────
export interface ApiError {
  message: string
  status: number
  errors?: Record<string, string[]>
}

// ─── Utility types ────────────────────────────────────────────
export type Nullable<T> = T | null
export type Optional<T> = T | undefined
export type ID = string | number

// ─── Component prop utilities ─────────────────────────────────
export interface BaseProps {
  className?: string
  testId?: string
}

// ─── Environment ──────────────────────────────────────────────
export type Environment = 'development' | 'staging' | 'production'

// ─── Auth domain types (Sprint 2) ───────────────────────────────
export type UserRole = 'empresa' | 'transportista' | 'admin'

export interface User {
  id: string
  email: string
  role: UserRole
  is_active: boolean
  email_verified: boolean
  created_at: string
  profile: EmpresaProfile | TransportistaProfile | null
}

export interface EmpresaProfile {
  id: string
  user_id: string
  razon_social: string
  ruc: string
  telefono: string | null
  ciudad: string | null
  descripcion: string | null
}

export interface TransportistaProfile {
  id: string
  user_id: string
  nombre_completo: string
  dni: string
  telefono: string | null
  ciudad: string | null
  licencia: string | null
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresIn: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterEmpresaPayload {
  email: string
  password: string
  role: 'empresa'
  razon_social: string
  ruc: string
  telefono?: string
  ciudad?: string
}

export interface RegisterTransportistaPayload {
  email: string
  password: string
  role: 'transportista'
  nombre_completo: string
  dni: string
  telefono?: string
  ciudad?: string
  licencia?: string
}

export type RegisterPayload = RegisterEmpresaPayload | RegisterTransportistaPayload

// ─── Carga domain types (Sprint 4) ──────────────────────────────
export type CargaEstado =
  | 'pendiente'
  | 'activa'
  | 'en_transito'
  | 'completada'
  | 'cancelada'

export interface Carga {
  id:             string
  empresa_id:     string
  origen:         string
  destino:        string
  peso:           number
  tipo_mercancia: string
  precio:         number
  fecha_carga:    string   // 'YYYY-MM-DD'
  descripcion:    string | null
  estado:         CargaEstado
  created_at:     string
  updated_at:     string
}

export interface CreateCargaPayload {
  origen:         string
  destino:        string
  peso:           number
  tipo_mercancia: string
  precio:         number
  fecha_carga:    string
  descripcion?:   string
  estado?:        CargaEstado
}

export type UpdateCargaPayload = Partial<CreateCargaPayload>

export interface PaginatedResponse<T> {
  data:       T[]
  meta: {
    page:       number
    limit:      number
    total:      number
    totalPages: number
  }
}

// ─── Vehiculo (Sprint 5) ──────────────────────────────────────
export type VehiculoTipo = 'camion' | 'camioneta' | 'trailer' | 'furgon' | 'moto' | 'otro'

export interface Vehiculo {
  id:               string
  transportista_id: string
  placa:            string
  marca:            string
  modelo:           string
  anio:             number
  color:            string | null
  tipo:             VehiculoTipo
  capacidad_kg:     number
  is_principal:     boolean
  created_at:       string
  updated_at:       string
}

export interface CreateVehiculoPayload {
  placa:         string
  marca:         string
  modelo:        string
  anio:          number
  color?:        string
  tipo:          VehiculoTipo
  capacidad_kg:  number
  is_principal?: boolean
}

export type UpdateVehiculoPayload = Partial<Omit<CreateVehiculoPayload, 'placa'>>

// ─── RutaRetorno (Sprint 5) ───────────────────────────────────
export type RutaEstado = 'disponible' | 'completado' | 'cancelado'

export interface RutaRetorno {
  id:                      string
  transportista_id:        string
  vehiculo_id:             string | null
  origen:                  string
  destino:                 string
  fecha_salida:            string
  fecha_llegada_est:       string | null
  capacidad_disponible_kg: number
  precio_por_kg:           number
  descripcion:             string | null
  estado:                  RutaEstado
  created_at:              string
  updated_at:              string
}

export interface CreateRutaPayload {
  origen:                  string
  destino:                 string
  fecha_salida:            string
  fecha_llegada_est?:      string
  capacidad_disponible_kg: number
  precio_por_kg:           number
  descripcion?:            string
  vehiculo_id?:            string
}

export type UpdateRutaPayload = Partial<CreateRutaPayload & { estado: RutaEstado }>

// ─── Perfil update payloads (Sprint 5) ───────────────────────
export interface UpdateTransportistaProfilePayload {
  nombre_completo?: string
  telefono?:        string
  ciudad?:          string
  licencia?:        string
}

export interface UpdateEmpresaProfilePayload {
  razon_social?: string
  telefono?:     string
  ciudad?:       string
  descripcion?:  string
}

// ─── Marketplace (Sprint 6) ───────────────────────────────────
export interface MarketplaceCarga extends Carga {
  empresa_nombre: string
}

export interface MarketplaceFilters {
  origen?:         string
  destino?:        string
  fecha_carga?:    string
  peso_max?:       number
  tipo_mercancia?: string
  precio_min?:     number
  page?:           number
  limit?:          number
}

// ─── Postulaciones (Sprint 7) ──────────────────────────────────
export type PostulacionEstado = 'pendiente' | 'aceptada' | 'rechazada'

export interface Postulacion {
  id:               string
  carga_id:         string
  transportista_id: string
  estado:           PostulacionEstado
  created_at:       string
  updated_at:       string
}

export type TransportistaEstado = 'disponible' | 'asignado' | 'en_transito' | 'descansando' | 'fuera_de_servicio'

export interface DescansoInfo {
  estado:                   TransportistaEstado
  is_descansando:          boolean
  descanso_inicio_at:      string | null
  descanso_fin_at:         string | null
  minutos_restantes:       number
  horas_restantes_formatted: string
}

export interface PostulacionConTransportista extends Postulacion {
  nombre_completo:      string
  dni:                  string
  telefono:             string | null
  ciudad:               string | null
  licencia:             string | null
  email:                string
  transportista_estado?: TransportistaEstado
  descanso_fin_at?:     string | null
  is_descansando?:      boolean
}


export interface PostulacionConCarga extends Postulacion {
  origen:         string
  destino:        string
  peso:           number
  tipo_mercancia: string
  precio:         number
  fecha_carga:    string
  carga_estado:   string
  empresa_nombre: string
}

// ─── Recomendaciones Geolocalizadas (Sprint 9) ─────────────────
export interface RecommendedCarga extends MarketplaceCarga {
  distancia_km?: number
}

export type MatchType = 'exact' | 'recommended' | 'none'

export interface RecommendationParams {
  destino:        string
  origen?:         string
  radius_km?:      number
  peso_max?:       number
  tipo_mercancia?: string
  precio_min?:     number
  page?:           number
  limit?:          number
}

export interface RecommendationResponseMeta {
  match_type:     MatchType
  target_destino: string
  radius_km:      number
  message:        string
  engine:         string
  page:           number
  limit:          number
  total:          number
  totalPages:     number
}

// ─── Viajes & Seguimiento (Sprint 10) ─────────────────────────
export type ViajeEstado = 'disponible' | 'asignada' | 'en_transito' | 'completada' | 'cancelada'

export interface Viaje {
  id:               string
  carga_id:         string
  transportista_id: string
  empresa_id:       string
  estado:           ViajeEstado
  latitud_actual:   number | null
  longitud_actual:  number | null
  iniciado_at:      string | null
  completado_at:    string | null
  created_at:       string
  updated_at:       string
}

export interface ViajeConDetalles extends Viaje {
  origen:                 string
  destino:                string
  peso:                   number
  tipo_mercancia:         string
  precio:                 number
  fecha_carga:            string
  descripcion:            string | null
  empresa_nombre:         string
  empresa_email:          string
  transportista_nombre:   string
  transportista_dni:      string
  transportista_telefono: string | null
  transportista_licencia: string | null
}

// ─── Mensajería Privada / Chat (Sprint 11) ────────────────────
export type MensajeTipo = 'texto' | 'imagen' | 'documento' | 'ubicacion' | 'audio'

export interface Mensaje {
  id:              string
  conversacion_id: string
  sender_id:       string
  content:         string
  tipo:            MensajeTipo
  leido:           boolean
  created_at:      string
}

export interface ConversacionConDetalles {
  id:                 string
  carga_id:           string
  viaje_id:           string | null
  empresa_id:         string
  transportista_id:   string
  origen:             string
  destino:            string
  tipo_mercancia:     string
  carga_estado:       string
  viaje_estado:       string | null
  partner_id:         string
  partner_nombre:     string
  partner_email:      string
  partner_role:       'empresa' | 'transportista'
  ultimo_mensaje:     string | null
  ultimo_mensaje_at:  string | null
  unread_count:       number
  created_at:         string
  updated_at:         string
}

// ─── Dashboard Ejecutivo (Sprint 12) ──────────────────────────
export type PeriodoFiltro = 'hoy' | '7d' | '30d' | 'mes' | 'anio' | 'todos'

export interface DashboardKpis {
  total_ingresos:             number
  viajes_activos:             number
  viajes_completados:         number
  viajes_cancelados:          number
  transportistas_activos:     number
  empresas_activas:           number
  cargas_publicadas:          number
  cargas_completadas:         number
  cargas_pendientes:          number
  total_postulaciones:        number
  transportistas_descansando?: number
}

export interface ResumenOperativo {
  viajes_en_transito:        number
  viajes_finalizados_hoy:    number
  nuevas_cargas_hoy:         number
  nuevos_transportistas_hoy: number
  nuevas_empresas_hoy:       number
  transportistas_descansando?: number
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

// ─── Notificaciones ────────────────────────────────────────────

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






