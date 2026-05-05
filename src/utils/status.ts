import { PaymentStatus } from '@/types/payment.types';

export interface StatusMeta {
  label: string;
  color: string;         // Tailwind bg class
  textColor: string;     // Tailwind text class
  ringColor: string;     // Tailwind ring class
  dot: string;           // dot bg class
}

const STATUS_MAP: Record<PaymentStatus, StatusMeta> = {
  [PaymentStatus.CREATED]:  { label: 'Created',  color: 'bg-slate-100',  textColor: 'text-slate-700',  ringColor: 'ring-slate-300',  dot: 'bg-slate-400'  },
  [PaymentStatus.PENDING]:  { label: 'Pending',  color: 'bg-amber-50',   textColor: 'text-amber-700',  ringColor: 'ring-amber-200',  dot: 'bg-amber-400'  },
  [PaymentStatus.SUCCESS]:  { label: 'Success',  color: 'bg-emerald-50', textColor: 'text-emerald-700',ringColor: 'ring-emerald-200',dot: 'bg-emerald-500'},
  [PaymentStatus.FAILED]:   { label: 'Failed',   color: 'bg-red-50',     textColor: 'text-red-700',    ringColor: 'ring-red-200',    dot: 'bg-red-500'    },
  [PaymentStatus.EXPIRED]:  { label: 'Expired',  color: 'bg-orange-50',  textColor: 'text-orange-700', ringColor: 'ring-orange-200', dot: 'bg-orange-400' },
  [PaymentStatus.REVERSED]: { label: 'Reversed', color: 'bg-purple-50',  textColor: 'text-purple-700', ringColor: 'ring-purple-200', dot: 'bg-purple-500' },
  [PaymentStatus.UNKNOWN]:  { label: 'Unknown',  color: 'bg-gray-100',   textColor: 'text-gray-600',   ringColor: 'ring-gray-200',   dot: 'bg-gray-400'   },
};

export function getStatusMeta(status: PaymentStatus): StatusMeta {
  return STATUS_MAP[status] ?? STATUS_MAP[PaymentStatus.UNKNOWN];
}

export const CHART_COLORS: Record<PaymentStatus, string> = {
  [PaymentStatus.CREATED]:  '#94a3b8',
  [PaymentStatus.PENDING]:  '#f59e0b',
  [PaymentStatus.SUCCESS]:  '#10b981',
  [PaymentStatus.FAILED]:   '#ef4444',
  [PaymentStatus.EXPIRED]:  '#f97316',
  [PaymentStatus.REVERSED]: '#a855f7',
  [PaymentStatus.UNKNOWN]:  '#9ca3af',
};
