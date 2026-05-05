import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { paymentsApi } from '@/api/payments.api';
import { Card, CardHeader, CardTitle, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/hooks/useToast';

const CURRENCIES = [
  { value: 'ZAR', label: 'ZAR — South African Rand' },
  { value: 'USD', label: 'USD — US Dollar'           },
  { value: 'EUR', label: 'EUR — Euro'                },
  { value: 'GBP', label: 'GBP — British Pound'       },
  { value: 'KES', label: 'KES — Kenyan Shilling'     },
];

// Use z.number() + register valueAsNumber:true so TypeScript sees a real number,
// avoiding the z.coerce resolver input-type mismatch with react-hook-form.
const schema = z.object({
  app_id:            z.string().min(1, 'Required').max(100),
  merchant_id:       z.string().min(1, 'Required').max(100),
  customer_id:       z.string().max(255).optional(),
  reference_id:      z.string().min(1, 'Required').max(255),
  amount:            z.number().int('Must be whole cents').min(1, 'Min 1 cent'),
  currency:          z.string().length(3, 'Must be 3-letter ISO code'),
  cardholder_name:   z.string().max(255).optional(),
  cardholder_email:  z.string().max(255).optional(),
  order_description: z.string().max(500).optional(),
  idempotency_key:   z.string().min(1, 'Required').max(500),
});

type FormValues = z.infer<typeof schema>;

function genIdempotencyKey(): string {
  return `web-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function CreatePaymentPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { success, error: toastError } = useToast();

  // Third generic (TTransformedValues = FormValues) ensures handleSubmit
  // provides FormValues to the callback, not the looser FieldValues default.
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      currency:        'ZAR',
      idempotency_key: genIdempotencyKey(),
    },
  });

  const mutation = useMutation({
    mutationFn: (data: FormValues) =>
      paymentsApi.create({
        ...data,
        cardholder_email: data.cardholder_email || undefined,
      }),
    onSuccess: (payment) => {
      success('Payment created', `ID: ${payment.id}`);
      void qc.invalidateQueries({ queryKey: ['payments'] });
      navigate(`/payments/${payment.id}`);
    },
    onError: (err: Error) => {
      toastError('Failed to create payment', err.message);
    },
  });

  return (
    <div className="max-w-2xl space-y-5">
      {/* Back link — plain Link to avoid asChild pattern */}
      <Link
        to="/payments"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Payments
      </Link>

      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-5">
        {/* Tenant & Reference */}
        <Card>
          <CardHeader><CardTitle>Payment Context</CardTitle></CardHeader>
          <CardBody className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="App ID"
              placeholder="amai"
              required
              error={errors.app_id?.message}
              {...register('app_id')}
            />
            <Input
              label="Merchant ID"
              placeholder="merchant_001"
              required
              error={errors.merchant_id?.message}
              {...register('merchant_id')}
            />
            <Input
              label="Customer ID"
              placeholder="customer_42"
              error={errors.customer_id?.message}
              {...register('customer_id')}
            />
            <Input
              label="Reference ID"
              placeholder="ORDER-2024-001"
              required
              error={errors.reference_id?.message}
              {...register('reference_id')}
            />
          </CardBody>
        </Card>

        {/* Amount */}
        <Card>
          <CardHeader><CardTitle>Amount</CardTitle></CardHeader>
          <CardBody className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Amount (in cents)"
              type="number"
              placeholder="5000  →  R 50.00"
              required
              hint="Enter amount in the smallest currency unit (e.g. 5000 = R 50.00)"
              error={errors.amount?.message}
              // valueAsNumber converts the string from the input to a number
              // before Zod sees it, so z.number() (not z.coerce) works correctly.
              {...register('amount', { valueAsNumber: true })}
            />
            <Select
              label="Currency"
              options={CURRENCIES}
              required
              error={errors.currency?.message}
              {...register('currency')}
            />
          </CardBody>
        </Card>

        {/* Cardholder */}
        <Card>
          <CardHeader><CardTitle>Cardholder (optional)</CardTitle></CardHeader>
          <CardBody className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Cardholder Name"
              placeholder="John Doe"
              error={errors.cardholder_name?.message}
              {...register('cardholder_name')}
            />
            <Input
              label="Cardholder Email"
              type="email"
              placeholder="john@example.com"
              error={errors.cardholder_email?.message}
              {...register('cardholder_email')}
            />
            <Input
              label="Order Description"
              placeholder="School fees Q2 2024"
              className="sm:col-span-2"
              error={errors.order_description?.message}
              {...register('order_description')}
            />
          </CardBody>
        </Card>

        {/* Idempotency */}
        <Card>
          <CardHeader>
            <CardTitle>Idempotency Key</CardTitle>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={() => setValue('idempotency_key', genIdempotencyKey())}
            >
              Regenerate
            </Button>
          </CardHeader>
          <CardBody>
            <Input
              label="Idempotency Key"
              required
              hint="Unique key that prevents duplicate payments. Repeated requests with the same key return the cached response."
              error={errors.idempotency_key?.message}
              {...register('idempotency_key')}
            />
          </CardBody>
        </Card>

        <div className="flex justify-end gap-3">
          <Button variant="secondary" type="button" onClick={() => navigate('/payments')}>
            Cancel
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            Create Payment
          </Button>
        </div>
      </form>
    </div>
  );
}
