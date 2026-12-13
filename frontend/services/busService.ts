import { api } from './api';

export interface Bus {
  id: number;
  bus_number: string;
  registration_number: string;
  bus_type: string;
  capacity: number;
  is_active: boolean;
}

export async function getBuses() {
  const response = await api.get<Bus[]>('/buses/');
  return response.data;
}
