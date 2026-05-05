import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  CreditCard,
  PlusCircle,
  Activity,
  Settings,
  Zap,
} from 'lucide-react';
import { cn } from '@/utils/cn';

const NAV = [
  { to: '/',               icon: LayoutDashboard, label: 'Dashboard'      },
  { to: '/payments',       icon: CreditCard,      label: 'Payments'       },
  { to: '/payments/new',   icon: PlusCircle,      label: 'New Payment'    },
  { to: '/health',         icon: Activity,        label: 'Health'         },
  { to: '/settings',       icon: Settings,        label: 'Settings'       },
];

export function Sidebar() {
  return (
    <aside className="flex h-full w-60 flex-col border-r border-slate-200 bg-white">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
          <Zap className="h-5 w-5 text-white" />
        </div>
        <div>
          <span className="text-sm font-bold text-slate-900">BrainPay</span>
          <p className="text-[10px] leading-none text-slate-400 uppercase tracking-widest">Dashboard</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
              )
            }
          >
            <Icon className="h-4 w-4 flex-shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-200 px-5 py-4">
        <p className="text-[11px] text-slate-400">© 2024 BrainStake</p>
      </div>
    </aside>
  );
}
