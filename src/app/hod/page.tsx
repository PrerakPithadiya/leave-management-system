import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { DashboardPage } from '@/components/dashboard-page';
import { getLeaveRequests } from '@/lib/store';
import { HodDashboardClient } from './hod-dashboard-client';
import { DepartmentSelector } from './department-selector';
import { departmentTypes, type Department } from '@/lib/types';

async function HodDashboardData({ department }: { department?: Department }) {
  if (!department) {
    return (
      <div className="text-center py-16 border-2 border-dashed rounded-lg bg-card">
        <h3 className="text-xl font-semibold">Select a Department</h3>
        <p className="text-muted-foreground mt-2">
          Please select your department to view leave requests.
        </p>
      </div>
    );
  }
  const allDeptRequests = await getLeaveRequests({ department });
  return <HodDashboardClient requests={allDeptRequests} />;
}

export default function HODDashboard({
  searchParams,
}: {
  searchParams?: { [key: string]: string | string[] | undefined };
}) {
  const departmentParam = searchParams?.department;
  const department =
    typeof departmentParam === 'string' &&
    departmentTypes.includes(departmentParam as any)
      ? (departmentParam as Department)
      : undefined;

  return (
    <DashboardPage
      title="HOD Dashboard"
      actions={<DepartmentSelector selectedDepartment={department} />}
    >
      <Suspense
        fallback={
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        }
      >
        <HodDashboardData department={department} />
      </Suspense>
    </DashboardPage>
  );
}
