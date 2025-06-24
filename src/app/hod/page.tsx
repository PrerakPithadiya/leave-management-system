import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { DashboardPage } from '@/components/dashboard-page';
import { getLeaveRequests } from '@/lib/store';
import { HodDashboardClient } from './hod-dashboard-client';

async function HodDashboardData() {
  // Mock HOD is from Computer Science department
  const allDeptRequests = await getLeaveRequests({ department: 'Computer Science and Engineering (CSE)' });
  return <HodDashboardClient requests={allDeptRequests} />;
}


export default function HODDashboard() {
  return (
    <DashboardPage title="HOD Dashboard">
      <Suspense fallback={<div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>}>
        <HodDashboardData />
      </Suspense>
    </DashboardPage>
  );
}
