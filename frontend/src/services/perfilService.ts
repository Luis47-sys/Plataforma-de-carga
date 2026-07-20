import apiClient from './api'
import type { UpdateTransportistaProfilePayload, UpdateEmpresaProfilePayload, TransportistaProfile, EmpresaProfile, DescansoInfo } from '@/types'

interface ApiItem<T> { success: boolean; data: T; message?: string }

export const getDescansoInfo = async (): Promise<DescansoInfo> => {
  const { data } = await apiClient.get<ApiItem<DescansoInfo>>('/perfil/descanso')
  return data.data
}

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

