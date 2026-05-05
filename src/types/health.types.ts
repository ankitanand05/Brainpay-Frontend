export type HealthStatus = 'ok' | 'error' | 'shutting_down';

export interface ComponentHealth {
  status: HealthStatus;
  message?: string;
}

export interface HealthResponse {
  status: HealthStatus;
  info: Record<string, ComponentHealth>;
  error: Record<string, ComponentHealth>;
  details: Record<string, ComponentHealth>;
}
