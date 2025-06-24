import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { DashboardPage } from '@/components/dashboard-page';
import { LeaveRequestCard } from '@/components/leave/leave-request-card';
import { getLeaveRequests } from '@/lib/store';
import { NewLeaveRequestDialog } from '@/app/faculty/new-leave-request-dialog';

async function LeaveRequestList() {
  // We'll mock the faculty user as F001
  const requests = await getLeaveRequests({ facultyId: 'F001' });
  
  if (requests.length === 0) {
    return (
      <div className="text-center py-16 border-2 border-dashed rounded-lg bg-card">
        <h3 className="text-xl font-semibold">No Leave Requests Found</h3>
        <p className="text-muted-foreground mt-2">You haven't submitted any leave requests yet.</p>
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

export default function FacultyDashboard() {
  return (
    <DashboardPage
      title="My Leave Requests"
      actions={<NewLeaveRequestDialog />}
    >
      <Suspense fallback={<div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>}>
        <LeaveRequestList />
      </Suspense>
    </DashboardPage>
  );
}
