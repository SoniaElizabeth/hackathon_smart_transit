import { api } from './api';

export interface TransitPass {
  id: number;
  user_id: number;
  pass_type: 'Daily' | 'Weekly' | 'Monthly';
  start_date: string;
  expiry_date: string;
  qr_code: string;
  is_active: boolean;
  qr_image?: string;
}

export interface CreatePassPayload {
  pass_type: 'Daily' | 'Weekly' | 'Monthly';
  start_date: string;
  expiry_date: string;
}

export async function getPasses() {
  const response = await api.get<TransitPass[]>('/passes/');
  return response.data;
}

export async function getPass(passId: number) {
  const response = await api.get<TransitPass>(`/passes/${passId}`);
  return response.data;
}

export async function createPass(payload: CreatePassPayload) {
  const response = await api.post<TransitPass & { message: string; pass_id: number; qr_image?: string }>('/passes/', payload);
  return response.data;
}
