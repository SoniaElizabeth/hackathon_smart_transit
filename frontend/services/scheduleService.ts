import { api } from './api';

export interface Schedule {
  id: number;
  bus_id: number;
  route_id: number;
  departure_time: string;
  arrival_time: string;
  operating_days: string;
  is_active: boolean;
}

export async function getSchedules() {
  const response = await api.get<Schedule[]>('/schedules/');
  return response.data;
}

export async function getRouteSchedules(routeId: number) {
  const response = await api.get<Schedule[]>(`/schedules/route/${routeId}`);
  return response.data;
}
