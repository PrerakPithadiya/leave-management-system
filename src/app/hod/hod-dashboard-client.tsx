'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { Loader2, LogOut } from 'lucide-react';
import type { Department, LeaveRequest, Hod } from '@/lib/types';
import { getFacultyLeaveRequests, updateRequest, getHodDataAction } from '@/app/actions';
import { HodLoginForm } from './hod-login-form';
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
import { DepartmentSelector } from './department-selector';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getInitials } from '@/lib/utils';
import { CreateAnnouncement } from '@/components/announcements/create-announcement';


function AuthenticatedHodView({
  hod,
  year,
  month,
  tab,
  onLogout,
}: {
  hod: Omit<Hod, 'password'>,
  year?: string;
  month?: string;
  tab?: string;
  onLogout: () => void;
}) {
  const [requests, setRequests] = useState<LeaveRequest[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const departmentAbbreviation = hod.department.match(/\(([^)]+)\)/)?.[1] || hod.department;
  
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const fetchRequests = useCallback(() => {
    setIsLoading(true);
    getFacultyLeaveRequests({ department: hod.department, year, month }).then(data => {
      setRequests(data);
      setIsLoading(false);
    });
  }, [hod.department, year, month]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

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

  const pendingRequests = requests.filter(r => r.status === 'Pending HOD Approval');
  const otherRequests = requests.filter(r => r.status !== 'Pending HOD Approval');
  
  const validTabs = ['pending', 'history', 'analytics', 'calendar', 'announcements'];
  let defaultTab = tab && validTabs.includes(tab) ? tab : 'pending';

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold">Welcome, {hod.name} ({departmentAbbreviation} HOD)</h3>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 rounded-full hover:bg-transparent">
              <Avatar className="h-10 w-10">
                <AvatarFallback>{getInitials(hod.name)}</AvatarFallback>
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
          <TabsTrigger value="history">Department History</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
          <TabsTrigger value="announcements">Announcements</TabsTrigger>
        </TabsList>
        <TabsContent value="pending" className="mt-6">
          <LeaveRequestTable requests={pendingRequests} role="hod" onAction={handleAction} />
        </TabsContent>
        <TabsContent value="history" className="mt-6">
          <LeaveRequestTable requests={otherRequests} role="hod" onAction={handleAction} />
        </TabsContent>
        <TabsContent value="analytics" className="mt-6">
          <AnalyticsView department={hod.department} />
        </TabsContent>
        <TabsContent value="calendar" className="mt-6">
          <LeaveCalendarView department={hod.department} />
        </TabsContent>
        <TabsContent value="announcements" className="mt-6">
            <div className="max-w-2xl mx-auto">
                <CreateAnnouncement 
                    department={hod.department}
                    creatorName={hod.name}
                    creatorRole="HOD"
                />
            </div>
        </TabsContent>
      </Tabs>
    </>
  );
}

export function HodDashboardClient({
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
  const [authenticatedHod, setAuthenticatedHod] = useState<Omit<Hod, 'password'> | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      setIsLoading(true);
      if (department) {
        const storedHodUsername = sessionStorage.getItem('authenticated_hod_username');
        const storedDepartment = sessionStorage.getItem('authenticated_hod_department');

        if (storedHodUsername && storedDepartment === department) {
          const hod = await getHodDataAction(department);
          // Simple check if the fetched HOD matches the one in session
          if (hod && hod.username === storedHodUsername) {
            setAuthenticatedHod(hod);
          } else {
            sessionStorage.removeItem('authenticated_hod_username');
            sessionStorage.removeItem('authenticated_hod_department');
            setAuthenticatedHod(null);
          }
        } else {
          setAuthenticatedHod(null);
        }
      } else {
        setAuthenticatedHod(null);
      }
      setIsLoading(false);
    };
    checkAuth();
  }, [department]);

  const handleLoginSuccess = (hod: Omit<Hod, 'password'>) => {
    sessionStorage.setItem('authenticated_hod_username', hod.username);
    sessionStorage.setItem('authenticated_hod_department', hod.department);
    sessionStorage.setItem('authenticated_user_role', 'hod');
    setAuthenticatedHod(hod);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('authenticated_hod_username');
    sessionStorage.removeItem('authenticated_hod_department');
    sessionStorage.removeItem('authenticated_user_role');
    setAuthenticatedHod(null);
  };

  return (
    <DashboardPage
      title="HOD Dashboard"
      actions={
        department && authenticatedHod ? (
            <div className="flex items-center gap-4">
            <LeaveFilter selectedYear={year} selectedMonth={month} disabled={!authenticatedHod || !department} />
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
                Please select your department to view leave requests.
              </p>
              <DepartmentSelector selectedDepartment={department} />
            </div>
          );
        }

        if (!authenticatedHod) {
          return <HodLoginForm department={department} onLoginSuccess={handleLoginSuccess} />;
        }

        return <AuthenticatedHodView hod={authenticatedHod} year={year} month={month} tab={tab} onLogout={handleLogout} />;
      })()}
    </DashboardPage>
  );
}
