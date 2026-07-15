import apiClient from './api'
import type { Vehiculo, CreateVehiculoPayload, UpdateVehiculoPayload } from '@/types'

interface ApiItem<T> { success: boolean; data: T; message?: string }
interface ApiList<T> { success: boolean; data: T[] }

export const getVehiculos = async (): Promise<Vehiculo[]> => {
  const { data } = await apiClient.get<ApiList<Vehiculo>>('/vehiculos')
  return data.data
}

export const getVehiculo = async (id: string): Promise<Vehiculo> => {
  const { data } = await apiClient.get<ApiItem<Vehiculo>>(`/vehiculos/${id}`)
  return data.data
}

export const createVehiculo = async (payload: CreateVehiculoPayload): Promise<Vehiculo> => {
  const { data } = await apiClient.post<ApiItem<Vehiculo>>('/vehiculos', payload)
  return data.data
}

export const updateVehiculo = async (id: string, payload: UpdateVehiculoPayload): Promise<Vehiculo> => {
  const { data } = await apiClient.put<ApiItem<Vehiculo>>(`/vehiculos/${id}`, payload)
  return data.data
}

export const deleteVehiculo = async (id: string): Promise<void> => {
  await apiClient.delete(`/vehiculos/${id}`)
}
