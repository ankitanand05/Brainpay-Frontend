import { formatAmount } from '@/utils/currency';
import { cn } from '@/utils/cn';

interface Props {
  amount: number;
  currency?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizes = { sm: 'text-sm', md: 'text-base', lg: 'text-2xl font-bold' };

export function AmountDisplay({ amount, currency = 'ZAR', className, size = 'md' }: Props) {
  return (
    <span className={cn('font-mono tabular-nums', sizes[size], className)}>
      {formatAmount(amount, currency)}
    </span>
  );
}
