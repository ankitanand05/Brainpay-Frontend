import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Filter, RefreshCw, Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { paymentsApi } from '@/api/payments.api';
import { PaymentStatus, type ListPaymentsQuery } from '@/types/payment.types';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { PaymentStatusBadge } from '@/components/shared/PaymentStatusBadge';
import { AmountDisplay } from '@/components/shared/AmountDisplay';
import { TableSkeleton } from '@/components/shared/Skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { QueryError } from '@/components/shared/ErrorBoundary';
import { formatDate } from '@/utils/date';
import { useDebounce } from '@/hooks/useDebounce';

const STATUS_OPTIONS = [
  { value: '',                    label: 'All Statuses'  },
  { value: PaymentStatus.CREATED, label: 'Created'  },
  { value: PaymentStatus.PENDING, label: 'Pending'  },
  { value: PaymentStatus.SUCCESS, label: 'Success'  },
  { value: PaymentStatus.FAILED,  label: 'Failed'   },
  { value: PaymentStatus.EXPIRED, label: 'Expired'  },
  { value: PaymentStatus.REVERSED,label: 'Reversed' },
  { value: PaymentStatus.UNKNOWN, label: 'Unknown'  },
];

export function PaymentListPage() {
  const navigate = useNavigate();
  const [search,  setSearch]  = useState('');
  const [status,  setStatus]  = useState('');
  const [appId,   setAppId]   = useState('');
  const [from,    setFrom]    = useState('');
  const [to,      setTo]      = useState('');
  const [page,    setPage]    = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const debouncedSearch = useDebounce(search, 400);

  const query: ListPaymentsQuery = {
    ...(debouncedSearch && { search: debouncedSearch }),
    ...(status && { status: status as PaymentStatus }),
    ...(appId  && { app_id: appId }),
    ...(from   && { from: new Date(from + 'T00:00:00').toISOString() }),
    ...(to     && { to:   new Date(to   + 'T23:59:59').toISOString() }),
    page,
    limit: 20,
  };

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['payments', query],
    queryFn: () => paymentsApi.list(query),
  });

  const clearFilters = () => {
    setSearch(''); setStatus(''); setAppId(''); setFrom(''); setTo(''); setPage(1);
  };

  const hasFilters = search || status || appId || from || to;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-48">
          <Input
            placeholder="Search by reference, customer, email…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <Button
          variant="secondary"
          leftIcon={<Filter className="h-4 w-4" />}
          onClick={() => setShowFilters((v) => !v)}
        >
          Filters {hasFilters && <span className="ml-1 h-2 w-2 rounded-full bg-brand-500" />}
        </Button>
        <Button
          variant="secondary"
          leftIcon={<RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />}
          onClick={() => refetch()}
        >
          Refresh
        </Button>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => navigate('/payments/new')}>
          New Payment
        </Button>
      </div>

      {/* Filter row */}
      {showFilters && (
        <div className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-4 animate-fade-in">
          <div className="w-44">
            <Select
              placeholder="All Statuses"
              options={STATUS_OPTIONS}
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            />
          </div>
          <div className="w-48">
            <Input
              placeholder="App ID"
              value={appId}
              onChange={(e) => { setAppId(e.target.value); setPage(1); }}
            />
          </div>
          <div className="w-40">
            <Input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} />
          </div>
          <span className="self-center text-slate-400">→</span>
          <div className="w-40">
            <Input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} />
          </div>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>Clear</Button>
          )}
        </div>
      )}

      {/* Table */}
      <Card padding={false}>
        <CardHeader>
          <CardTitle>
            Payments
            {data && (
              <span className="ml-2 text-xs font-normal text-slate-400">
                ({data.total.toLocaleString()} total)
              </span>
            )}
          </CardTitle>
        </CardHeader>

        {isLoading ? (
          <TableSkeleton rows={8} cols={7} />
        ) : isError ? (
          <QueryError message={(error as Error).message} onRetry={() => refetch()} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-left">
                    {['Reference ID', 'App / Merchant', 'Amount', 'Status', 'Gateway', 'Created', ''].map((h) => (
                      <th key={h} className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(data?.data ?? []).map((p) => (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-50 cursor-pointer transition-colors"
                      onClick={() => navigate(`/payments/${p.id}`)}
                    >
                      <td className="px-4 py-3">
                        <span className="font-medium text-slate-900 font-mono text-xs">{p.reference_id}</span>
                        {p.customer_id && (
                          <p className="text-xs text-slate-400 mt-0.5">{p.customer_id}</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-medium text-slate-700">{p.app_id}</span>
                        <p className="text-xs text-slate-400">{p.merchant_id}</p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <AmountDisplay amount={p.amount} currency={p.currency} size="sm" />
                      </td>
                      <td className="px-4 py-3">
                        <PaymentStatusBadge status={p.status} />
                      </td>
                      <td className="px-4 py-3 text-slate-500">{p.gateway_name}</td>
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                        {formatDate(p.created_at, 'dd MMM yy, HH:mm')}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          to={`/payments/${p.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="text-xs text-brand-600 hover:underline"
                        >
                          View →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {data?.data.length === 0 && (
                <EmptyState
                  icon={<Search className="h-12 w-12" />}
                  title="No payments found"
                  description={hasFilters ? 'Try adjusting your filters.' : 'Create your first payment to get started.'}
                  action={
                    hasFilters
                      ? <Button variant="secondary" size="sm" onClick={clearFilters}>Clear filters</Button>
                      : <Button size="sm" onClick={() => navigate('/payments/new')}>Create Payment</Button>
                  }
                />
              )}
            </div>

            {/* Pagination */}
            {data && data.total_pages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
                <p className="text-xs text-slate-500">
                  Page {data.page} of {data.total_pages} · {data.total.toLocaleString()} records
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<ChevronLeft className="h-4 w-4" />}
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Prev
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    rightIcon={<ChevronRight className="h-4 w-4" />}
                    disabled={page >= data.total_pages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
