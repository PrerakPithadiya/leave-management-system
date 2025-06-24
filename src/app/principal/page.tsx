import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { DashboardPage } from '@/components/dashboard-page';
import { getLeaveRequests } from '@/lib/store';
import { PrincipalDashboardClient } from './principal-dashboard-client';


async function PrincipalDashboardData() {
  const allRequests = await getLeaveRequests();
  return <PrincipalDashboardClient requests={allRequests} />;
}

export default function PrincipalDashboard() {
  return (
    <DashboardPage title="Principal Dashboard">
      <Suspense fallback={<div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>}>
        <PrincipalDashboardData />
      </Suspense>
    </DashboardPage>
  );
}
