'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { Loader2, LogOut } from 'lucide-react';
import type { Department, LeaveRequest, LeaveStatus, Principal } from '@/lib/types';
import { getFacultyLeaveRequests, updateRequest, getPrincipalDataAction } from '@/app/actions';
import { PrincipalLoginForm } from './principal-login-form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { AnalyticsView } from '@/components/analytics/analytics-view';
import { LeaveCalendarView } from '@/components/calendar/leave-calendar-view';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Link from 'next/link';
import { LeaveRequestTable } from '@/components/leave/leave-request-table';
import { DashboardPage } from '@/components/dashboard-page';
import { LeaveFilter } from '@/components/leave/leave-filter';
import { DepartmentSelector } from '../hod/department-selector';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getInitials } from '@/lib/utils';
import { CreateAnnouncement } from '@/components/announcements/create-announcement';

function AuthenticatedPrincipalView({
  principal,
  department,
  year,
  month,
  tab,
  onLogout,
}: {
  principal: Omit<Principal, 'password'>,
  department: Department,
  year?: string,
  month?: string,
  tab?: string,
  onLogout: () => void;
}) {
  const [requests, setRequests] = useState<LeaveRequest[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const fetchRequests = useCallback(() => {
    setIsLoading(true);
    getFacultyLeaveRequests({ department, year, month }).then(data => {
      const visibleStatuses: LeaveStatus[] = ['Pending Principal Approval', 'Approved', 'Rejected by Principal'];
      const visibleRequests = data.filter(r => visibleStatuses.includes(r.status));
      setRequests(visibleRequests);
      setIsLoading(false);
    });
  }, [department, year, month]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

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

  const handleTabChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', value);
    router.push(`${pathname}?${params.toString()}`);
  };

  if (isLoading) {
    return <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>;
  }

  if (!requests) {
    return null;
  }

  const pendingRequests = requests.filter(r => r.status === 'Pending Principal Approval');
  const otherRequests = requests.filter(r => r.status !== 'Pending Principal Approval');

  const validTabs = ['pending', 'history', 'analytics', 'calendar', 'announcements'];
  const defaultTab = tab && validTabs.includes(tab) ? tab : 'pending';

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold">Welcome, {principal.name} (Principal)</h3>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 rounded-full hover:bg-transparent">
              <Avatar className="h-10 w-10">
                  <AvatarFallback>{getInitials(principal.name)}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href="/profile">Profile</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Tabs defaultValue={defaultTab} onValueChange={handleTabChange}>
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="pending">Pending Your Approval</TabsTrigger>
          <TabsTrigger value="history">All Leave History</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
          <TabsTrigger value="announcements">Announcements</TabsTrigger>
        </TabsList>
        <TabsContent value="pending" className="mt-6">
          <LeaveRequestTable requests={pendingRequests} role="principal" onAction={handleAction} />
        </TabsContent>
        <TabsContent value="history" className="mt-6">
          <LeaveRequestTable requests={otherRequests} role="principal" onAction={handleAction} />
        </TabsContent>
        <TabsContent value="analytics" className="mt-6">
          <AnalyticsView department={department} />
        </TabsContent>
        <TabsContent value="calendar" className="mt-6">
          <LeaveCalendarView department={department} />
        </TabsContent>
        <TabsContent value="announcements" className="mt-6">
            <div className="max-w-2xl mx-auto">
                <CreateAnnouncement 
                    department={department}
                    creatorName={principal.name}
                    creatorRole="Principal"
                />
            </div>
        </TabsContent>
      </Tabs>
    </>
  );
}

export function PrincipalDashboardClient({
  department,
  year,
  month,
  tab,
}: {
  department?: Department;
  year?: string;
  month?: string;
  tab?: string;
}) {
  const [authenticatedPrincipal, setAuthenticatedPrincipal] = useState<Omit<Principal, 'password'> | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      setIsLoading(true);
      if (department) {
        const storedPrincipalUsername = sessionStorage.getItem('authenticated_principal_username');
        const storedDepartment = sessionStorage.getItem('authenticated_principal_department');

        if (storedPrincipalUsername && storedDepartment === department) {
          const principal = await getPrincipalDataAction(department);
          if (principal && principal.username === storedPrincipalUsername) {
            setAuthenticatedPrincipal(principal);
          } else {
            sessionStorage.removeItem('authenticated_principal_username');
            sessionStorage.removeItem('authenticated_principal_department');
            setAuthenticatedPrincipal(null);
          }
        } else {
          setAuthenticatedPrincipal(null);
        }
      } else {
        setAuthenticatedPrincipal(null);
      }
      setIsLoading(false);
    };
    checkAuth();
  }, [department]);

  const handleLoginSuccess = (principal: Omit<Principal, 'password'>) => {
    sessionStorage.setItem('authenticated_principal_username', principal.username);
    if (department) {
      sessionStorage.setItem('authenticated_principal_department', department);
    }
    sessionStorage.setItem('authenticated_user_role', 'principal');
    setAuthenticatedPrincipal(principal);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('authenticated_principal_username');
    sessionStorage.removeItem('authenticated_principal_department');
    sessionStorage.removeItem('authenticated_user_role');
    setAuthenticatedPrincipal(null);
  };

  return (
    <DashboardPage
      title="Principal Dashboard"
      actions={
        department && authenticatedPrincipal ? (
            <div className="flex items-center gap-4">
            <LeaveFilter selectedYear={year} selectedMonth={month} disabled={!authenticatedPrincipal || !department} />
            <DepartmentSelector selectedDepartment={department} />
            </div>
        ) : null
      }
    >
      {(() => {
        if (isLoading) {
            return <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>;
        }
        
        if (!department) {
          return (
            <div className="text-center py-16 border-2 border-dashed rounded-lg bg-card flex flex-col items-center gap-4">
              <h3 className="text-xl font-semibold">Select a Department</h3>
              <p className="text-muted-foreground mt-2">
                Please select a department to view leave requests.
              </p>
              <DepartmentSelector selectedDepartment={department} />
            </div>
          );
        }

        if (!authenticatedPrincipal) {
          return <PrincipalLoginForm department={department} onLoginSuccess={handleLoginSuccess} />;
        }

        return <AuthenticatedPrincipalView principal={authenticatedPrincipal} department={department} year={year} month={month} tab={tab} onLogout={handleLogout} />;
      })()}
    </DashboardPage>
  );
}
