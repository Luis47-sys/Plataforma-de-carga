/**
 * CargaYa — Servicio de Cargas (Frontend)
 *
 * Encapsula todas las llamadas HTTP al endpoint /cargas.
 */

import apiClient from './api'
import type { Carga, CreateCargaPayload, UpdateCargaPayload, CargaEstado } from '@/types'

interface ApiListResponse {
  success: boolean
  data: Carga[]
  meta: { page: number; limit: number; total: number; totalPages: number }
}

interface ApiItemResponse {
  success: boolean
  data: Carga
  message?: string
}

export interface ListCargasParams {
  estado?: CargaEstado
  page?:   number
  limit?:  number
}

// ─── GET /cargas ──────────────────────────────────────────────
export const getCargas = async (params: ListCargasParams = {}) => {
  const { data } = await apiClient.get<ApiListResponse>('/cargas', { params })
  return { cargas: data.data, meta: data.meta }
}

// ─── GET /cargas/:id ──────────────────────────────────────────
export const getCarga = async (id: string): Promise<Carga> => {
  const { data } = await apiClient.get<ApiItemResponse>(`/cargas/${id}`)
  return data.data
}

// ─── POST /cargas ─────────────────────────────────────────────
export const createCarga = async (payload: CreateCargaPayload): Promise<Carga> => {
  const { data } = await apiClient.post<ApiItemResponse>('/cargas', payload)
  return data.data
}

// ─── PUT /cargas/:id ──────────────────────────────────────────
export const updateCarga = async (id: string, payload: UpdateCargaPayload): Promise<Carga> => {
  const { data } = await apiClient.put<ApiItemResponse>(`/cargas/${id}`, payload)
  return data.data
}

// ─── DELETE /cargas/:id ───────────────────────────────────────
export const deleteCarga = async (id: string): Promise<Carga> => {
  const { data } = await apiClient.delete<ApiItemResponse>(`/cargas/${id}`)
  return data.data
}
