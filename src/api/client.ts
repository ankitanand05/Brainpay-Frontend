import axios, { type AxiosError } from 'axios';
import { useConfigStore } from '@/stores/config.store';

const apiClient = axios.create({
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const { apiKey, baseUrl } = useConfigStore.getState();
  config.baseURL = baseUrl;
  if (apiKey) config.headers['x-api-key'] = apiKey;
  config.headers['x-correlation-id'] =
    `web-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  (err: AxiosError<{ message: string | string[] }>) => {
    const raw = err.response?.data?.message ?? err.message ?? 'Unexpected error';
    const message = Array.isArray(raw) ? raw.join(', ') : raw;
    return Promise.reject(new Error(message));
  },
);

export default apiClient;
