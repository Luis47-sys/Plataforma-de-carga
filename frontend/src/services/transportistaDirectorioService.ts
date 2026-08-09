/**
 * CargaYa — Servicio: Directorio de Transportistas (Frontend)
 */

import apiClient from './api'

export interface TransportistaDirectorioItem {
  user_id:               string
  nombre_completo:       string
  telefono:              string | null
  ciudad:                string | null
  licencia:              string | null
  estado:                'disponible' | 'asignado' | 'en_transito' | 'descansando' | 'fuera_de_servicio'
  vehiculo_tipo:          string | null
  vehiculo_placa:         string | null
  vehiculo_capacidad_kg:  number | null
  calificacion_promedio:  number | null
  calificacion_total:     number
}

interface ApiResponse {
  success: boolean
  data: TransportistaDirectorioItem[]
}

export const getTransportistas = async (): Promise<TransportistaDirectorioItem[]> => {
  const { data } = await apiClient.get<ApiResponse>('/transportistas')
  return data.data
}
