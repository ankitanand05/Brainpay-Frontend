import { useLocation } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useConfigStore } from '@/stores/config.store';
import { cn } from '@/utils/cn';

const TITLES: Record<string, string> = {
  '/':             'Dashboard',
  '/payments':     'Payments',
  '/payments/new': 'New Payment',
  '/health':       'System Health',
  '/settings':     'Settings',
};

function getTitle(pathname: string): string {
  if (pathname.startsWith('/payments/') && pathname !== '/payments/new') return 'Payment Detail';
  return TITLES[pathname] ?? 'BrainPay';
}

export function Header() {
  const { pathname } = useLocation();
  const apiKey = useConfigStore((s) => s.apiKey);

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
      <h1 className="text-lg font-semibold text-slate-900">{getTitle(pathname)}</h1>

      <div className="flex items-center gap-3">
        {/* API key indicator */}
        <div className={cn(
          'flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1',
          apiKey
            ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
            : 'bg-red-50 text-red-700 ring-red-200',
        )}>
          <span className={cn('h-1.5 w-1.5 rounded-full', apiKey ? 'bg-emerald-500' : 'bg-red-500')} />
          {apiKey ? 'API key set' : 'No API key'}
        </div>

        <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
          <Bell className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}
