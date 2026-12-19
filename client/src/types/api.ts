export interface ApiErrorDetail {
  code: string;
  message: string;
  details?: Record<string, string[] | undefined>;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorDetail;
}

export interface HealthResponse {
  success: boolean;
  status: 'ok' | 'degraded';
  server: string;
  database: 'connected' | 'disconnected' | 'not_configured';
  uptimeSeconds?: number;
  message?: string;
  timestamp: string;
}
