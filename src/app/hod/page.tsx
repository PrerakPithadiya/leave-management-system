'use client';
import { Suspense, use } from 'react';
import { Loader2 } from 'lucide-react';
import { DashboardPage } from '@/components/dashboard-page';
import { LeaveRequestCard } from '@/components/leave/leave-request-card';
import { getLeaveRequests } from '@/lib/store';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { updateRequest } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import type { LeaveRequest } from '@/lib/types';

function LeaveRequestList({ requests, handleAction }: { requests: LeaveRequest[], handleAction: (requestId: string, action: "approve" | "reject", remarks?: string) => Promise<void> }) {
  if (requests.length === 0) {
    return (
      <div className="text-center py-16 border-2 border-dashed rounded-lg bg-card">
        <h3 className="text-xl font-semibold">No Requests Found</h3>
        <p className="text-muted-foreground mt-2">There are no leave requests to show in this category.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {requests.map((request) => (
        <LeaveRequestCard key={request.id} request={request} role="hod" onAction={handleAction} />
      ))}
    </div>
  );
}

function HodRequestLists({ handleAction }: { handleAction: (requestId: string, action: "approve" | "reject", remarks?: string) => Promise<void> }) {
  // Mock HOD is from Computer Science department
  const allDeptRequests = use(getLeaveRequests({ department: 'Computer Science' }));

  const pendingRequests = allDeptRequests.filter(r => r.status === 'Pending HOD Approval');
  const otherRequests = allDeptRequests.filter(r => r.status !== 'Pending HOD Approval');

  return (
    <Tabs defaultValue="pending">
      <TabsList>
        <TabsTrigger value="pending">Pending Your Approval</TabsTrigger>
        <TabsTrigger value="history">Department History</TabsTrigger>
      </TabsList>
      <TabsContent value="pending" className="mt-6">
        <LeaveRequestList requests={pendingRequests} handleAction={handleAction} />
      </TabsContent>
      <TabsContent value="history" className="mt-6">
        <LeaveRequestList requests={otherRequests} handleAction={handleAction} />
      </TabsContent>
    </Tabs>
  )
}

export default function HODDashboard() {
  const { toast } = useToast();

  const handleAction = async (requestId: string, action: 'approve' | 'reject', remarks?: string) => {
    try {
      await updateRequest(requestId, action, remarks, 'hod');
      toast({
        title: 'Action Successful',
        description: `The leave request has been ${action === 'approve' ? 'approved' : 'rejected'}.`,
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Action Failed',
        description: 'There was an error processing the request.',
      });
    }
  };

  return (
    <DashboardPage title="HOD Dashboard">
      <Suspense fallback={<div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>}>
        <HodRequestLists handleAction={handleAction}/>
      </Suspense>
    </DashboardPage>
  );
}
