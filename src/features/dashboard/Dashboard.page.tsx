import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import {
  CreditCard, TrendingUp, CheckCircle2, Users,
  ArrowRight, ExternalLink,
} from 'lucide-react';
import { paymentsApi } from '@/api/payments.api';
import { Card, CardHeader, CardTitle, CardBody } from '@/components/ui/Card';
import { PaymentStatusBadge } from '@/components/shared/PaymentStatusBadge';
import { AmountDisplay } from '@/components/shared/AmountDisplay';
import { StatsSkeleton, TableSkeleton } from '@/components/shared/Skeleton';
import { QueryError } from '@/components/shared/ErrorBoundary';
import { formatDate } from '@/utils/date';
import { CHART_COLORS } from '@/utils/status';
import { PaymentStatus } from '@/types/payment.types';

function StatCard({
  icon: Icon, label, value, sub, color,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
  sub?: string;
  color: string;
}) {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
          {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
        </div>
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
      </div>
    </Card>
  );
}

export function DashboardPage() {
  const statsQuery = useQuery({
    queryKey: ['payment-stats'],
    queryFn: () => paymentsApi.stats(),
    refetchInterval: 30_000,
  });

  const recentQuery = useQuery({
    queryKey: ['payments-recent'],
    queryFn: () => paymentsApi.list({ limit: 8, sort_by: 'created_at', sort_order: 'DESC' }),
    refetchInterval: 30_000,
  });

  const stats = statsQuery.data;

  const chartData = stats
    ? Object.entries(stats.by_status)
        .filter(([, v]) => v > 0)
        .map(([status, value]) => ({
          name: status,
          value,
          color: CHART_COLORS[status as PaymentStatus],
        }))
    : [];

  return (
    <div className="space-y-6">
      {/* Stats grid */}
      {statsQuery.isLoading ? (
        <StatsSkeleton />
      ) : statsQuery.isError ? (
        <QueryError message={(statsQuery.error as Error).message} onRetry={() => statsQuery.refetch()} />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard
            icon={CreditCard}
            label="Total Payments"
            value={stats?.total.toLocaleString() ?? '—'}
            sub="All time"
            color="bg-brand-600"
          />
          <StatCard
            icon={CheckCircle2}
            label="Success Rate"
            value={`${stats?.success_rate ?? 0}%`}
            sub="Of terminal payments"
            color="bg-emerald-500"
          />
          <StatCard
            icon={TrendingUp}
            label="Volume (Success)"
            value={<AmountDisplay amount={stats?.total_successful_amount ?? 0} size="lg" />}
            sub="Settled amount"
            color="bg-purple-500"
          />
          <StatCard
            icon={Users}
            label="Active Tenants"
            value={stats?.active_tenants ?? '—'}
            sub="Unique app IDs"
            color="bg-amber-500"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Status breakdown chart */}
        <Card padding={false} className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Status Breakdown</CardTitle>
          </CardHeader>
          <CardBody className="h-64">
            {statsQuery.isLoading ? (
              <div className="flex h-full items-center justify-center">
                <div className="h-40 w-40 animate-pulse rounded-full bg-slate-200" />
              </div>
            ) : chartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [Number(value).toLocaleString(), String(name)]}
                    wrapperClassName="!text-xs !rounded-lg"
                  />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    formatter={(value) => <span style={{ fontSize: 11 }}>{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardBody>
        </Card>

        {/* Recent payments */}
        <Card padding={false} className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Recent Payments</CardTitle>
            <Link
              to="/payments"
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>

          {recentQuery.isLoading ? (
            <TableSkeleton rows={6} cols={4} />
          ) : recentQuery.isError ? (
            <QueryError message={(recentQuery.error as Error).message} />
          ) : (
            <div className="divide-y divide-slate-100">
              {(recentQuery.data?.data ?? []).map((p) => (
                <Link
                  key={p.id}
                  to={`/payments/${p.id}`}
                  className="flex items-center justify-between px-6 py-3 hover:bg-slate-50 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">{p.reference_id}</p>
                    <p className="text-xs text-slate-500">{formatDate(p.created_at, 'dd MMM, HH:mm')}</p>
                  </div>
                  <div className="ml-4 flex items-center gap-3">
                    <PaymentStatusBadge status={p.status} />
                    <AmountDisplay amount={p.amount} currency={p.currency} size="sm" />
                    <ExternalLink className="h-3.5 w-3.5 text-slate-300" />
                  </div>
                </Link>
              ))}
              {recentQuery.data?.data.length === 0 && (
                <div className="py-12 text-center text-sm text-slate-400">No payments yet</div>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
