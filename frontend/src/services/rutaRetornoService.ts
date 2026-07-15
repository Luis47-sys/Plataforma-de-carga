import apiClient from './api'
import type { RutaRetorno, CreateRutaPayload, UpdateRutaPayload, RutaEstado } from '@/types'

interface ApiItem<T> { success: boolean; data: T; message?: string }
interface ApiPaginated<T> {
  success: boolean
  data: T[]
  meta: { page: number; limit: number; total: number; totalPages: number }
}

export interface ListRutasParams {
  estado?:    RutaEstado
  historial?: boolean
  page?:      number
  limit?:     number
}

export const getRutas = async (params: ListRutasParams = {}) => {
  const { data } = await apiClient.get<ApiPaginated<RutaRetorno>>('/rutas', { params })
  return { rutas: data.data, meta: data.meta }
}

export const getRuta = async (id: string): Promise<RutaRetorno> => {
  const { data } = await apiClient.get<ApiItem<RutaRetorno>>(`/rutas/${id}`)
  return data.data
}

export const createRuta = async (payload: CreateRutaPayload): Promise<RutaRetorno> => {
  const { data } = await apiClient.post<ApiItem<RutaRetorno>>('/rutas', payload)
  return data.data
}

export const updateRuta = async (id: string, payload: UpdateRutaPayload): Promise<RutaRetorno> => {
  const { data } = await apiClient.put<ApiItem<RutaRetorno>>(`/rutas/${id}`, payload)
  return data.data
}

export const deleteRuta = async (id: string): Promise<RutaRetorno> => {
  const { data } = await apiClient.delete<ApiItem<RutaRetorno>>(`/rutas/${id}`)
  return data.data
}
