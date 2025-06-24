import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { DashboardPage } from '@/components/dashboard-page';
import { LeaveRequestCard } from '@/components/leave/leave-request-card';
import { getLeaveRequests } from '@/lib/store';
import { NewLeaveRequestDialog } from '@/app/faculty/new-leave-request-dialog';
import { DepartmentSelector } from '@/app/hod/department-selector';
import { departmentTypes, type Department } from '@/lib/types';

async function LeaveRequestList({ department }: { department?: Department }) {
  if (!department) {
    return (
      <div className="text-center py-16 border-2 border-dashed rounded-lg bg-card">
        <h3 className="text-xl font-semibold">Select your Department</h3>
        <p className="text-muted-foreground mt-2">
          Please select your department to manage your leave requests.
        </p>
      </div>
    );
  }
  // We'll mock the faculty user as F001
  const requests = await getLeaveRequests({ facultyId: 'F001', department });
  
  if (requests.length === 0) {
    return (
      <div className="text-center py-16 border-2 border-dashed rounded-lg bg-card">
        <h3 className="text-xl font-semibold">No Leave Requests Found</h3>
        <p className="text-muted-foreground mt-2">You haven't submitted any leave requests for this department yet.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {requests.map((request) => (
        <LeaveRequestCard key={request.id} request={request} role="faculty" />
      ))}
    </div>
  );
}

export default function FacultyDashboard({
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
      title="My Leave Requests"
      actions={
        <>
          <DepartmentSelector selectedDepartment={department} />
          <NewLeaveRequestDialog department={department} />
        </>
      }
    >
      <Suspense fallback={<div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>}>
        <LeaveRequestList department={department} />
      </Suspense>
    </DashboardPage>
  );
}
