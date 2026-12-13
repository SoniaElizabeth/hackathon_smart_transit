import { api } from './api';

export interface ServiceAlert {
  id: number;
  route_id: number | null;
  title: string;
  message: string;
  severity: 'Information' | 'Warning' | 'Critical';
  is_active: boolean;
  created_at: string;
}

export async function getAlerts() {
  const response = await api.get<ServiceAlert[]>('/alerts/');
  return response.data;
}
