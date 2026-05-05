export enum PaymentStatus {
  CREATED  = 'CREATED',
  PENDING  = 'PENDING',
  SUCCESS  = 'SUCCESS',
  FAILED   = 'FAILED',
  EXPIRED  = 'EXPIRED',
  REVERSED = 'REVERSED',
  UNKNOWN  = 'UNKNOWN',
}

export interface Payment {
  id: string;
  app_id: string;
  merchant_id: string;
  customer_id?: string;
  reference_id: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  gateway_name: string;
  gateway_transaction_id?: string;
  payment_url?: string;
  idempotency_key: string;
  failure_reason?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface PaginatedPayments {
  data: Payment[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface ListPaymentsQuery {
  app_id?: string;
  merchant_id?: string;
  customer_id?: string;
  status?: PaymentStatus;
  gateway_name?: string;
  from?: string;
  to?: string;
  search?: string;
  page?: number;
  limit?: number;
  sort_by?: 'created_at' | 'updated_at' | 'amount' | 'status';
  sort_order?: 'ASC' | 'DESC';
}

export interface CreatePaymentPayload {
  app_id: string;
  merchant_id: string;
  customer_id?: string;
  reference_id: string;
  amount: number;
  currency: string;
  cardholder_name?: string;
  cardholder_email?: string;
  order_description?: string;
  metadata?: Record<string, unknown>;
  idempotency_key: string;
}

export interface PaymentStats {
  total: number;
  total_successful_amount: number;
  success_rate: number;
  by_status: Record<PaymentStatus, number>;
  active_tenants: number;
}

export interface AuditLog {
  id: string;
  payment_id?: string;
  event_type: string;
  from_status?: string;
  to_status?: string;
  metadata?: Record<string, unknown>;
  actor?: string;
  correlation_id?: string;
  created_at: string;
}

export interface PaymentAttempt {
  id: string;
  payment_id: string;
  gateway_name?: string;
  attempt_type: string;
  status?: string;
  request_payload?: Record<string, unknown>;
  response_payload?: Record<string, unknown>;
  http_status_code?: number;
  error_message?: string;
  duration_ms: number;
  correlation_id?: string;
  created_at: string;
}

export interface ApiError {
  statusCode: number;
  message: string;
  error: string;
}
