import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft, Copy, ExternalLink, CheckCircle2,
  Clock, AlertCircle, RefreshCw,
} from 'lucide-react';
import { paymentsApi } from '@/api/payments.api';
import { Card, CardHeader, CardTitle, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PaymentStatusBadge } from '@/components/shared/PaymentStatusBadge';
import { AmountDisplay } from '@/components/shared/AmountDisplay';
import { PageSpinner } from '@/components/ui/Spinner';
import { QueryError } from '@/components/shared/ErrorBoundary';
import { EmptyState } from '@/components/shared/EmptyState';
import { formatDate, formatRelative } from '@/utils/date';
import { useToast } from '@/hooks/useToast';

type Tab = 'info' | 'audit' | 'attempts';

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start">
      <dt className="w-44 shrink-0 text-xs font-medium uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="text-sm text-slate-900">{value ?? <span className="text-slate-300">—</span>}</dd>
    </div>
  );
}

function StatusStep({ from, to, at }: { from?: string; to: string; at: string }) {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100">
          <CheckCircle2 className="h-4 w-4 text-brand-600" />
        </div>
        <div className="w-px flex-1 bg-slate-200 mt-1" />
      </div>
      <div className="pb-5 min-w-0">
        <p className="text-sm font-medium text-slate-900">
          {from ? `${from} → ${to}` : to}
        </p>
        <p className="text-xs text-slate-400">{formatDate(at)}</p>
      </div>
    </div>
  );
}

export function PaymentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { success } = useToast();
  const [tab, setTab] = useState<Tab>('info');

  const paymentQ  = useQuery({ queryKey: ['payment', id], queryFn: () => paymentsApi.getById(id!) });
  const auditQ    = useQuery({ queryKey: ['audit', id],   queryFn: () => paymentsApi.auditLogs(id!), enabled: tab === 'audit' });
  const attemptsQ = useQuery({ queryKey: ['attempts', id],queryFn: () => paymentsApi.attempts(id!),  enabled: tab === 'attempts' });

  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => success('Copied', label));
  };

  if (paymentQ.isLoading) return <PageSpinner />;
  if (paymentQ.isError)
    return <QueryError message={(paymentQ.error as Error).message} onRetry={() => paymentQ.refetch()} />;

  const p = paymentQ.data!;

  const TABS: { key: Tab; label: string }[] = [
    { key: 'info',     label: 'Payment Info'      },
    { key: 'audit',    label: 'Audit Trail'        },
    { key: 'attempts', label: 'Gateway Attempts'   },
  ];

  return (
    <div className="space-y-5">
      {/* Back + header */}
      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/payments"
          className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <div className="flex items-center gap-3">
          <h2 className="text-base font-semibold text-slate-900 font-mono">{p.reference_id}</h2>
          <PaymentStatusBadge status={p.status} />
          <AmountDisplay amount={p.amount} currency={p.currency} size="lg" />
        </div>
        <div className="ml-auto flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            onClick={() => paymentQ.refetch()}
          >
            Refresh
          </Button>
          {p.payment_url && (
            <Button
              size="sm"
              leftIcon={<ExternalLink className="h-3.5 w-3.5" />}
              onClick={() => window.open(p.payment_url!, '_blank')}
            >
              Open Payment Link
            </Button>
          )}
        </div>
      </div>

      {/* Payment URL banner */}
      {p.payment_url && (
        <div className="flex items-center gap-3 rounded-xl border border-brand-200 bg-brand-50 px-4 py-3">
          <ExternalLink className="h-4 w-4 text-brand-600 shrink-0" />
          <p className="flex-1 truncate text-sm text-brand-800 font-mono">{p.payment_url}</p>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Copy className="h-3.5 w-3.5" />}
            onClick={() => copy(p.payment_url!, 'Payment URL copied')}
          >
            Copy
          </Button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 border-b border-slate-200">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
              tab === t.key
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab: Info */}
      {tab === 'info' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Main details */}
          <Card className="lg:col-span-2">
            <CardHeader><CardTitle>Payment Details</CardTitle></CardHeader>
            <CardBody>
              <dl className="space-y-4">
                <DetailRow label="Payment ID" value={
                  <span className="flex items-center gap-2 font-mono text-xs">
                    {p.id}
                    <button onClick={() => copy(p.id, 'ID copied')} className="text-slate-400 hover:text-slate-600">
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </span>
                } />
                <DetailRow label="Reference ID"   value={<span className="font-mono text-xs">{p.reference_id}</span>} />
                <DetailRow label="App ID"          value={p.app_id} />
                <DetailRow label="Merchant ID"     value={p.merchant_id} />
                <DetailRow label="Customer ID"     value={p.customer_id} />
                <DetailRow label="Amount"          value={<AmountDisplay amount={p.amount} currency={p.currency} />} />
                <DetailRow label="Currency"        value={p.currency} />
                <DetailRow label="Gateway"         value={p.gateway_name} />
                <DetailRow label="Transaction ID"  value={p.gateway_transaction_id
                  ? <span className="font-mono text-xs">{p.gateway_transaction_id}</span>
                  : undefined}
                />
                <DetailRow label="Idempotency Key" value={<span className="font-mono text-xs break-all">{p.idempotency_key}</span>} />
                {p.failure_reason && <DetailRow label="Failure Reason" value={<span className="text-red-600">{p.failure_reason}</span>} />}
                <DetailRow label="Created"  value={formatDate(p.created_at)} />
                <DetailRow label="Updated"  value={`${formatDate(p.updated_at)} (${formatRelative(p.updated_at)})`} />
              </dl>
            </CardBody>
          </Card>

          {/* Metadata */}
          <div className="space-y-5">
            <Card>
              <CardHeader><CardTitle>Metadata</CardTitle></CardHeader>
              <CardBody>
                {p.metadata && Object.keys(p.metadata).length > 0 ? (
                  <pre className="rounded bg-slate-50 p-3 text-xs text-slate-700 overflow-auto max-h-48 font-mono">
                    {JSON.stringify(p.metadata, null, 2)}
                  </pre>
                ) : (
                  <p className="text-xs text-slate-400">No metadata</p>
                )}
              </CardBody>
            </Card>

            <Card>
              <CardHeader><CardTitle>Quick Actions</CardTitle></CardHeader>
              <CardBody className="space-y-2">
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  leftIcon={<Copy className="h-4 w-4" />}
                  onClick={() => copy(p.id, 'Payment ID copied')}
                >
                  Copy Payment ID
                </Button>
                {p.payment_url && (
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full"
                    leftIcon={<Copy className="h-4 w-4" />}
                    onClick={() => copy(p.payment_url!, 'URL copied')}
                  >
                    Copy Payment URL
                  </Button>
                )}
              </CardBody>
            </Card>
          </div>
        </div>
      )}

      {/* Tab: Audit Trail */}
      {tab === 'audit' && (
        <Card padding={false}>
          <CardHeader>
            <CardTitle>Audit Trail</CardTitle>
            <Button variant="ghost" size="sm" leftIcon={<RefreshCw className="h-3.5 w-3.5" />} onClick={() => auditQ.refetch()}>Refresh</Button>
          </CardHeader>
          {auditQ.isLoading ? (
            <div className="p-8 text-center"><div className="h-6 w-6 mx-auto animate-spin rounded-full border-2 border-brand-600 border-t-transparent" /></div>
          ) : auditQ.isError ? (
            <QueryError message={(auditQ.error as Error).message} onRetry={() => auditQ.refetch()} />
          ) : !auditQ.data?.length ? (
            <EmptyState icon={<Clock className="h-10 w-10" />} title="No audit entries" />
          ) : (
            <div className="p-6">
              <div className="space-y-0">
                {auditQ.data.map((log) => (
                  <StatusStep
                    key={log.id}
                    from={log.from_status}
                    to={log.to_status ?? log.event_type}
                    at={log.created_at}
                  />
                ))}
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Tab: Gateway Attempts */}
      {tab === 'attempts' && (
        <Card padding={false}>
          <CardHeader>
            <CardTitle>Gateway Attempts</CardTitle>
            <Button variant="ghost" size="sm" leftIcon={<RefreshCw className="h-3.5 w-3.5" />} onClick={() => attemptsQ.refetch()}>Refresh</Button>
          </CardHeader>
          {attemptsQ.isLoading ? (
            <div className="p-8 text-center"><div className="h-6 w-6 mx-auto animate-spin rounded-full border-2 border-brand-600 border-t-transparent" /></div>
          ) : attemptsQ.isError ? (
            <QueryError message={(attemptsQ.error as Error).message} onRetry={() => attemptsQ.refetch()} />
          ) : !attemptsQ.data?.length ? (
            <EmptyState icon={<AlertCircle className="h-10 w-10" />} title="No gateway attempts" />
          ) : (
            <div className="divide-y divide-slate-100">
              {attemptsQ.data.map((a) => (
                <div key={a.id} className="px-6 py-4">
                  <div className="flex flex-wrap items-center gap-3 mb-3">
                    <span className="font-mono text-xs font-semibold text-slate-900">{a.attempt_type}</span>
                    {a.status && (
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${a.status === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                        {a.status}
                      </span>
                    )}
                    <span className="text-xs text-slate-400">{a.duration_ms}ms</span>
                    {a.http_status_code && <span className="text-xs text-slate-400">HTTP {a.http_status_code}</span>}
                    <span className="ml-auto text-xs text-slate-400">{formatDate(a.created_at)}</span>
                  </div>
                  {a.error_message && (
                    <p className="text-xs text-red-600 mb-2">{a.error_message}</p>
                  )}
                  {a.response_payload && (
                    <details className="text-xs">
                      <summary className="cursor-pointer text-slate-500 hover:text-slate-700">View response payload</summary>
                      <pre className="mt-2 rounded bg-slate-50 p-3 overflow-auto max-h-40 font-mono text-slate-700">
                        {JSON.stringify(a.response_payload, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
