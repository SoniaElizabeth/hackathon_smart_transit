import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') ||
  'http://127.0.0.1:8000';

export const TOKEN_KEY = 'smart_transit_token';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem(TOKEN_KEY);
      await AsyncStorage.removeItem('smart_transit_user');
    }
    throw error;
  },
);

export function getApiError(error: unknown, fallback = 'Something went wrong.') {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'Unable to reach the backend. Check that the API server is running.';
    }
    const responseData = error.response.data as
      | { detail?: string | Array<{ loc?: Array<string | number>; msg?: string }> }
      | undefined;
    const detail = responseData?.detail;
    if (typeof detail === 'string') {
      return detail;
    }
    if (Array.isArray(detail) && detail.length > 0) {
      return detail
        .map((item) => {
          const field = item.loc?.filter((part) => part !== 'body').join('.');
          return field ? `${field}: ${item.msg || 'Invalid value'}` : item.msg;
        })
        .filter((message): message is string => Boolean(message))
        .join('. ');
    }
    if (error.response.status >= 500) {
      return 'The server encountered an error. Please try again.';
    }
  }
  return fallback;
}
