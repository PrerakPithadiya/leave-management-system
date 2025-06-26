
'use client';

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { Department, LeaveRequest, LeaveStatus } from '@/lib/types';
import { getFacultyLeaveRequests, updateRequest } from '@/app/actions';
import { LoginForm } from '@/app/faculty/login-form';
import { LeaveRequestCard } from '@/components/leave/leave-request-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { AnalyticsView } from '@/components/analytics/analytics-view';
import { LeaveCalendarView } from '@/components/calendar/leave-calendar-view';

function LeaveRequestList({ requests, handleAction }: { requests: LeaveRequest[], handleAction: (requestId: string, action: "approve" | "reject", remarks?: string) => Promise<void> }) {
  if (requests.length === 0) {
    return (
      <div className="text-center py-16 border-2 border-dashed rounded-lg bg-card">
        <h3 className="text-xl font-semibold">No Requests Found</h3>
        <p className="text-muted-foreground mt-2">There are no leave requests to show in this category.</p>
      </div>
    );
  }

  const parsedRequests = requests.map(r => ({
    ...r,
    startDate: new Date(r.startDate),
    endDate: new Date(r.endDate),
    createdAt: new Date(r.createdAt),
  }))

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {parsedRequests.map((request) => (
        <LeaveRequestCard key={request.id} request={request} role="principal" onAction={handleAction} />
      ))}
    </div>
  );
}

function AuthenticatedPrincipalView({ department }: { department: Department }) {
  const [requests, setRequests] = useState<LeaveRequest[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchRequests = () => {
    setIsLoading(true);
    getFacultyLeaveRequests(department).then(data => {
        const visibleStatuses: LeaveStatus[] = ['Pending Principal Approval', 'Approved', 'Rejected by Principal', 'Rejected by HOD'];
        const visibleRequests = data.filter(r => visibleStatuses.includes(r.status));
        setRequests(visibleRequests);
        setIsLoading(false);
    });
  }

  useEffect(() => {
    fetchRequests();
  }, [department]);

  const handleAction = async (requestId: string, action: 'approve' | 'reject', remarks?: string) => {
    try {
      await updateRequest(requestId, action, remarks, 'principal');
      toast({
        title: 'Action Successful',
        description: `The leave request has been finalized as ${action === 'approve' ? 'approved' : 'rejected'}.`,
      });
      fetchRequests(); // Refetch data after action
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Action Failed',
        description: 'There was an error processing the request.',
      });
    }
  };

  if (isLoading) {
      return <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>;
  }

  if (!requests) {
      return null;
  }

  const pendingRequests = requests.filter(r => r.status === 'Pending Principal Approval');
  const otherRequests = requests.filter(r => r.status !== 'Pending Principal Approval');

  return (
    <Tabs defaultValue="pending">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="pending">Pending Your Approval</TabsTrigger>
        <TabsTrigger value="history">All Leave History</TabsTrigger>
        <TabsTrigger value="analytics">Analytics</TabsTrigger>
        <TabsTrigger value="calendar">Calendar View</TabsTrigger>
      </TabsList>
      <TabsContent value="pending" className="mt-6">
        <LeaveRequestList requests={pendingRequests} handleAction={handleAction} />
      </TabsContent>
      <TabsContent value="history" className="mt-6">
        <LeaveRequestList requests={otherRequests} handleAction={handleAction} />
      </TabsContent>
      <TabsContent value="analytics" className="mt-6">
         <AnalyticsView department={department} />
      </TabsContent>
      <TabsContent value="calendar" className="mt-6">
        <LeaveCalendarView department={department} />
      </TabsContent>
    </Tabs>
  );
}

export function PrincipalDashboardClient({ department }: { department?: Department }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  useEffect(() => {
    if (department) {
      const authenticatedDept = sessionStorage.getItem('authenticated_principal_Department');
      if (authenticatedDept === department) {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
      }
    } else {
      setIsAuthenticated(false);
    }
  }, [department]);

  const handleLoginSuccess = () => {
    if (department) {
      sessionStorage.setItem('authenticated_principal_Department', department);
      setIsAuthenticated(true);
    }
  };

  if (!department) {
    return (
      <div className="text-center py-16 border-2 border-dashed rounded-lg bg-card">
        <h3 className="text-xl font-semibold">Select a Department</h3>
        <p className="text-muted-foreground mt-2">
          Please select a department to view leave requests.
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginForm department={department} onLoginSuccess={handleLoginSuccess} />;
  }

  return <AuthenticatedPrincipalView department={department} />;
}
