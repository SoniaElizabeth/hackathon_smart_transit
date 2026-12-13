import { api } from './api';

export interface RouteSummary {
  id: number;
  route_code: string;
  route_name: string;
  origin: string;
  destination: string;
  estimated_duration_minutes: number;
}

export interface RouteStop {
  stop_name: string;
  stop_sequence: number;
  latitude: number;
  longitude: number;
}

export interface RouteDetails extends RouteSummary {
  stops: RouteStop[];
}

export interface RouteListResponse {
  source: 'Redis Cache' | 'PostgreSQL';
  routes: RouteSummary[];
}

export async function getRoutes() {
  const response = await api.get<RouteListResponse | RouteSummary[]>('/routes/');
  if (Array.isArray(response.data)) return { source: 'PostgreSQL' as const, routes: response.data };
  return response.data;
}

export async function searchRoutes(origin: string, destination: string) {
  const response = await api.get<RouteSummary[]>('/routes/search/', { params: { origin, destination } });
  return response.data;
}

export async function getRoute(routeId: number) {
  const response = await api.get<RouteDetails>(`/routes/${routeId}`);
  return response.data;
}
