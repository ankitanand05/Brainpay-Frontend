import type {
  Payment,
  PaginatedPayments,
  ListPaymentsQuery,
  CreatePaymentPayload,
  PaymentStats,
  AuditLog,
  PaymentAttempt,
} from '@/types/payment.types';
import client from './client';

const BASE = '/v1/payments';

export const paymentsApi = {
  list(query: ListPaymentsQuery = {}): Promise<PaginatedPayments> {
    return client.get<PaginatedPayments>(BASE, { params: query }).then((r) => r.data);
  },

  getById(id: string): Promise<Payment> {
    return client.get<Payment>(`${BASE}/${id}`).then((r) => r.data);
  },

  getByReference(referenceId: string): Promise<Payment> {
    return client.get<Payment>(`${BASE}/reference/${referenceId}`).then((r) => r.data);
  },

  create(payload: CreatePaymentPayload): Promise<Payment> {
    return client.post<Payment>(BASE, payload).then((r) => r.data);
  },

  stats(params: { app_id?: string; from?: string; to?: string } = {}): Promise<PaymentStats> {
    return client.get<PaymentStats>(`${BASE}/stats`, { params }).then((r) => r.data);
  },

  auditLogs(paymentId: string): Promise<AuditLog[]> {
    return client.get<AuditLog[]>(`${BASE}/${paymentId}/audit`).then((r) => r.data);
  },

  attempts(paymentId: string): Promise<PaymentAttempt[]> {
    return client.get<PaymentAttempt[]>(`${BASE}/${paymentId}/attempts`).then((r) => r.data);
  },
};
