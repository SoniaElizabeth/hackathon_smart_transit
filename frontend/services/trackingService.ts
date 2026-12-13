import { api } from './api';

export interface BusLocation {
  bus_id: number;
  latitude: number;
  longitude: number;
  speed: number;
  updated_at: string;
}

export async function getBusLocation(busId: number) {
  const response = await api.get<BusLocation>(`/tracking/${busId}`);
  return response.data;
}
