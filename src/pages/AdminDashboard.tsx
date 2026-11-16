import { lazy, Suspense } from 'react';
import RouteLoader from '@/components/RouteLoader';

const LegacyAdminDashboard = lazy(() => import('./LegacyAdminDashboard'));
const WorkspaceAdminDashboard = lazy(() => import('./WorkspaceAdminDashboard'));

/** Switch only after the matching workspace database/functions are deployed. */
export default function AdminDashboard() {
  const Dashboard = import.meta.env.VITE_WORKSPACE_ADMIN_ENABLED === 'true'
    ? WorkspaceAdminDashboard
    : LegacyAdminDashboard;
  return <Suspense fallback={<RouteLoader />}><Dashboard /></Suspense>;
}
