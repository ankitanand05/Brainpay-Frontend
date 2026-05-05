import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageSpinner } from '@/components/ui/Spinner';

// Route-level code splitting — each page is its own chunk loaded on demand.
const DashboardPage    = lazy(() => import('@/features/dashboard/Dashboard.page').then((m) => ({ default: m.DashboardPage    })));
const PaymentListPage  = lazy(() => import('@/features/payments/PaymentList.page').then((m) => ({ default: m.PaymentListPage  })));
const PaymentDetailPage = lazy(() => import('@/features/payments/PaymentDetail.page').then((m) => ({ default: m.PaymentDetailPage })));
const CreatePaymentPage = lazy(() => import('@/features/payments/CreatePayment.page').then((m) => ({ default: m.CreatePaymentPage })));
const HealthPage       = lazy(() => import('@/features/health/Health.page').then((m) => ({ default: m.HealthPage       })));
const SettingsPage     = lazy(() => import('@/features/settings/Settings.page').then((m) => ({ default: m.SettingsPage     })));

function SuspensePage({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageSpinner />}>{children}</Suspense>;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true,          element: <SuspensePage><DashboardPage /></SuspensePage>     },
      { path: 'payments',     element: <SuspensePage><PaymentListPage /></SuspensePage>    },
      { path: 'payments/new', element: <SuspensePage><CreatePaymentPage /></SuspensePage>  },
      { path: 'payments/:id', element: <SuspensePage><PaymentDetailPage /></SuspensePage>  },
      { path: 'health',       element: <SuspensePage><HealthPage /></SuspensePage>         },
      { path: 'settings',     element: <SuspensePage><SettingsPage /></SuspensePage>       },
      { path: '*',            element: <Navigate to="/" replace />                         },
    ],
  },
]);
