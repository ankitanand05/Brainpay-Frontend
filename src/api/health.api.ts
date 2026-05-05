import type { HealthResponse } from '@/types/health.types';
import client from './client';

export const healthApi = {
  full(): Promise<HealthResponse> {
    return client.get<HealthResponse>('/v1/health').then((r) => r.data);
  },
  ready(): Promise<{ status: string }> {
    return client.get<{ status: string }>('/v1/health/ready').then((r) => r.data);
  },
  live(): Promise<{ status: string }> {
    return client.get<{ status: string }>('/v1/health/live').then((r) => r.data);
  },
};
