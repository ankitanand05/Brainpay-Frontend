import { useQuery } from '@tanstack/react-query';
import { RefreshCw, CheckCircle2, XCircle, AlertCircle, Database, Radio, Cpu } from 'lucide-react';
import { healthApi } from '@/api/health.api';
import { Card, CardHeader, CardTitle, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PageSpinner } from '@/components/ui/Spinner';
import { QueryError } from '@/components/shared/ErrorBoundary';
import { formatRelative } from '@/utils/date';
import type { HealthStatus } from '@/types/health.types';
import { cn } from '@/utils/cn';

const COMPONENT_ICONS: Record<string, React.ElementType> = {
  database:  Database,
  redis:     Radio,
  rabbitmq:  Radio,
  memory_heap: Cpu,
  memory_rss:  Cpu,
};

function StatusIcon({ status }: { status: HealthStatus }) {
  if (status === 'ok')    return <CheckCircle2 className="h-5 w-5 text-emerald-500" />;
  if (status === 'error') return <XCircle className="h-5 w-5 text-red-500" />;
  return <AlertCircle className="h-5 w-5 text-amber-500" />;
}

function OverallBadge({ status }: { status: HealthStatus }) {
  const styles: Record<HealthStatus, string> = {
    ok:            'bg-emerald-50 text-emerald-700 ring-emerald-200',
    error:         'bg-red-50 text-red-700 ring-red-200',
    shutting_down: 'bg-amber-50 text-amber-700 ring-amber-200',
  };
  const labels: Record<HealthStatus, string> = {
    ok:            'All Systems Operational',
    error:         'Service Degraded',
    shutting_down: 'Shutting Down',
  };
  return (
    <span className={cn('inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold ring-1', styles[status])}>
      <StatusIcon status={status} />
      {labels[status]}
    </span>
  );
}

export function HealthPage() {
  const { data, isLoading, isError, error, refetch, dataUpdatedAt, isFetching } = useQuery({
    queryKey: ['health'],
    queryFn:  () => healthApi.full(),
    refetchInterval: 30_000,
    retry: false,
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          {data && <OverallBadge status={data.status} />}
          {dataUpdatedAt > 0 && (
            <p className="mt-1.5 text-xs text-slate-400">
              Last checked {formatRelative(new Date(dataUpdatedAt))}
            </p>
          )}
        </div>
        <Button
          variant="secondary"
          leftIcon={<RefreshCw className={cn('h-4 w-4', isFetching && 'animate-spin')} />}
          onClick={() => refetch()}
        >
          Refresh
        </Button>
      </div>

      {isLoading ? (
        <PageSpinner />
      ) : isError ? (
        <QueryError
          message={`Service unreachable — ${(error as Error).message}`}
          onRetry={() => refetch()}
        />
      ) : (
        <>
          {/* Component cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries({ ...data!.info, ...data!.error }).map(([name, comp]) => {
              const Icon = COMPONENT_ICONS[name.toLowerCase()] ?? CheckCircle2;
              return (
                <Card key={name}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'rounded-lg p-2',
                        comp.status === 'ok' ? 'bg-emerald-50' : 'bg-red-50',
                      )}>
                        <Icon className={cn('h-5 w-5', comp.status === 'ok' ? 'text-emerald-600' : 'text-red-600')} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold capitalize text-slate-900">
                          {name.replace(/_/g, ' ')}
                        </p>
                        {comp.message && (
                          <p className="text-xs text-slate-500 mt-0.5">{comp.message}</p>
                        )}
                      </div>
                    </div>
                    <StatusIcon status={comp.status} />
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Raw JSON */}
          <Card>
            <CardHeader><CardTitle>Raw Health Response</CardTitle></CardHeader>
            <CardBody>
              <pre className="overflow-auto rounded bg-slate-50 p-4 text-xs font-mono text-slate-700 max-h-80">
                {JSON.stringify(data, null, 2)}
              </pre>
            </CardBody>
          </Card>
        </>
      )}
    </div>
  );
}
