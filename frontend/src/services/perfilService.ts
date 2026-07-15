import apiClient from './api'
import type { UpdateTransportistaProfilePayload, UpdateEmpresaProfilePayload, TransportistaProfile, EmpresaProfile } from '@/types'

interface ApiItem<T> { success: boolean; data: T; message?: string }

export const updateTransportistaProfile = async (
  payload: UpdateTransportistaProfilePayload
): Promise<TransportistaProfile> => {
  const { data } = await apiClient.put<ApiItem<TransportistaProfile>>('/perfil', payload)
  return data.data
}

export const updateEmpresaProfile = async (
  payload: UpdateEmpresaProfilePayload
): Promise<EmpresaProfile> => {
  const { data } = await apiClient.put<ApiItem<EmpresaProfile>>('/perfil', payload)
  return data.data
}
