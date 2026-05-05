import { cn } from '@/utils/cn';
import { getStatusMeta } from '@/utils/status';
import type { PaymentStatus } from '@/types/payment.types';

interface Props {
  status: PaymentStatus;
  showDot?: boolean;
  className?: string;
}

export function PaymentStatusBadge({ status, showDot = true, className }: Props) {
  const meta = getStatusMeta(status);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
        meta.color,
        meta.textColor,
        meta.ringColor,
        className,
      )}
    >
      {showDot && <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} />}
      {meta.label}
    </span>
  );
}
