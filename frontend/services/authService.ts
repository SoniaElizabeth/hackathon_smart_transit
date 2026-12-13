import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, TOKEN_KEY } from './api';

export interface AuthUser {
  id: number;
  full_name: string;
  email: string;
  is_active: boolean;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user_id: number;
  full_name: string;
}

export interface RegisterPayload {
  full_name: string;
  email: string;
  password: string;
}

export async function login(email: string, password: string) {
  const response = await api.post<LoginResponse>('/auth/login', { email, password });
  await AsyncStorage.setItem(TOKEN_KEY, response.data.access_token);

  try {
    const profile = await api.get<AuthUser>('/auth/me');
    await AsyncStorage.setItem('smart_transit_user', JSON.stringify(profile.data));
    return profile.data;
  } catch (error) {
    await AsyncStorage.removeItem(TOKEN_KEY);
    await AsyncStorage.removeItem('smart_transit_user');
    throw error;
  }
}

export async function register(payload: RegisterPayload) {
  const response = await api.post<AuthUser>('/auth/register', payload);
  return response.data;
}

export async function getCurrentUser() {
  const response = await api.get<AuthUser>('/auth/me');
  await AsyncStorage.setItem('smart_transit_user', JSON.stringify(response.data));
  return response.data;
}

export async function logout() {
  await AsyncStorage.removeItem(TOKEN_KEY);
  await AsyncStorage.removeItem('smart_transit_user');
}
