
'use client';

import { useState, useEffect } from 'react';
import { Loader2, LogOut } from 'lucide-react';
import type { Department, LeaveRequest } from '@/lib/types';
import { getFacultyLeaveRequests, updateRequest } from '@/app/actions';
import { HodLoginForm } from './hod-login-form';
import { LeaveRequestCard } from '@/components/leave/leave-request-card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { AnalyticsView } from '@/components/analytics/analytics-view';
import { LeaveCalendarView } from '@/components/calendar/leave-calendar-view';
import { Button } from '@/components/ui/button';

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
        <LeaveRequestCard key={request.id} request={request} role="hod" onAction={handleAction} />
      ))}
    </div>
  );
}

function AuthenticatedHodView({ department, onLogout }: { department: Department, onLogout: () => void }) {
    const [requests, setRequests] = useState<LeaveRequest[] | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { toast } = useToast();

    const fetchRequests = () => {
        setIsLoading(true);
        getFacultyLeaveRequests({ department }).then(data => {
            setRequests(data);
            setIsLoading(false);
        });
    }

    useEffect(() => {
        fetchRequests();
    }, [department]);

    const handleAction = async (requestId: string, action: 'approve' | 'reject', remarks?: string) => {
        try {
          await updateRequest(requestId, action, remarks, 'hod');
          toast({
            title: 'Action Successful',
            description: `The leave request has been ${action === 'approve' ? 'approved' : 'rejected'}.`,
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

    const pendingRequests = requests.filter(r => r.status === 'Pending HOD Approval');
    const otherRequests = requests.filter(r => r.status !== 'Pending HOD Approval');

    return (
        <>
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold">Welcome, HOD of {department}</h3>
                <Button variant="outline" onClick={onLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                </Button>
            </div>
            <Tabs defaultValue="pending">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="pending">Pending Your Approval</TabsTrigger>
                <TabsTrigger value="history">Department History</TabsTrigger>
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
        </>
      );
}

export function HodDashboardClient({ department }: { department?: Department }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  useEffect(() => {
    if (department) {
      const authenticatedDept = sessionStorage.getItem('authenticated_hod_Department');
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
      sessionStorage.setItem('authenticated_hod_Department', department);
      setIsAuthenticated(true);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('authenticated_hod_Department');
    setIsAuthenticated(false);
  };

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

  if (!isAuthenticated) {
    return <HodLoginForm department={department} onLoginSuccess={handleLoginSuccess} />;
  }

  return <AuthenticatedHodView department={department} onLogout={handleLogout} />;
}
