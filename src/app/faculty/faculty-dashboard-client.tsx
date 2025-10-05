'use client';

import { useState, useEffect, useCallback } from 'react';
import { Loader2, LogOut, PlusCircle } from 'lucide-react';
import type { Department, LeaveRequest, Faculty } from '@/lib/types';
import { getFacultyLeaveRequests, getFacultyDataAction } from '@/app/actions';
import { LoginForm } from './login-form';
import { NewLeaveRequestDialog } from './new-leave-request-dialog';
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
import { FacultyLeaveSummary } from '@/components/leave/faculty-leave-summary';
import { CreateAnnouncement } from '@/components/announcements/create-announcement';

function AuthenticatedView({
  faculty,
  filteredRequests,
  onLogout,
  refreshData,
}: {
  faculty: Omit<Faculty, 'password'>;
  filteredRequests: LeaveRequest[];
  onLogout: () => void;
  refreshData: () => void;
}) {
  const [isNewLeaveDialogOpen, setIsNewLeaveDialogOpen] = useState(false);
  const [defaultMonth, setDefaultMonth] = useState<number | undefined>(undefined);

  const openNewLeaveDialog = (monthIndex?: number) => {
    setDefaultMonth(monthIndex);
    setIsNewLeaveDialogOpen(true);
  };

  const handleLeaveRequestCreated = () => {
    setIsNewLeaveDialogOpen(false);
    refreshData();
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">Welcome, {faculty.name}</h3>
        <div className="flex items-center gap-2">
          <Button onClick={() => openNewLeaveDialog(undefined)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            New Leave Request
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full hover:bg-transparent">
                <Avatar className="h-10 w-10">
                  <AvatarFallback>{getInitials(faculty.name)}</AvatarFallback>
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
      </div>
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 space-y-6">
            <FacultyLeaveSummary faculty={faculty} />
            <LeaveRequestTable requests={filteredRequests} role="faculty" onDelete={refreshData} />
        </div>
        <div className="space-y-6">
            <CreateAnnouncement 
                department={faculty.department}
                creatorName={faculty.name}
                creatorRole="Faculty"
            />
        </div>
      </div>
      <NewLeaveRequestDialog 
        isOpen={isNewLeaveDialogOpen} 
        onOpenChange={setIsNewLeaveDialogOpen} 
        faculty={faculty} 
        onLeaveRequestCreated={handleLeaveRequestCreated}
        defaultMonth={defaultMonth}
      />
    </>
  );
}

export function FacultyDashboardClient({
  department,
  year,
  month,
}: {
  department?: Department;
  year?: string;
  month?: string;
}) {
  const [authenticatedFaculty, setAuthenticatedFaculty] = useState<Omit<Faculty, 'password'> | null>(null);
  const [filteredRequests, setFilteredRequests] = useState<LeaveRequest[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshData = useCallback(async (facultyId: string) => {
    setIsLoading(true);
    try {
      const [facultyData, filteredData] = await Promise.all([
        getFacultyDataAction(facultyId),
        getFacultyLeaveRequests({ facultyId, year, month }),
      ]);
      setAuthenticatedFaculty(facultyData || null);
      setFilteredRequests(filteredData);
    } catch (error) {
      console.error("Failed to refresh data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [year, month]);

  useEffect(() => {
    setIsLoading(true);
    if (department) {
      const storedFacultyId = sessionStorage.getItem('authenticated_faculty_Id');
      const storedDepartment = sessionStorage.getItem('authenticated_faculty_Department');

      if (storedFacultyId && storedDepartment === department) {
        refreshData(storedFacultyId);
      } else {
        setAuthenticatedFaculty(null);
        setFilteredRequests(null);
        setIsLoading(false);
      }
    } else {
      setAuthenticatedFaculty(null);
      setFilteredRequests(null);
      setIsLoading(false);
    }
  }, [department, refreshData]);

  const handleLoginSuccess = (faculty: Omit<Faculty, 'password'>) => {
    sessionStorage.setItem('authenticated_faculty_Id', faculty.id);
    sessionStorage.setItem('authenticated_faculty_Department', faculty.department);
    sessionStorage.setItem('authenticated_user_role', 'faculty');
    setAuthenticatedFaculty(faculty);
    refreshData(faculty.id);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('authenticated_faculty_Id');
    sessionStorage.removeItem('authenticated_faculty_Department');
    sessionStorage.removeItem('authenticated_user_role');
    setAuthenticatedFaculty(null);
    setFilteredRequests(null);
  };

  return (
    <DashboardPage
      title="Faculty Dashboard"
      actions={
        department && authenticatedFaculty ? (
            <div className="flex items-center gap-4">
            <LeaveFilter selectedYear={year} selectedMonth={month} disabled={!authenticatedFaculty || !department} />
            <DepartmentSelector selectedDepartment={department} />
            </div>
        ) : null
      }
    >
    {(() => {
        if (isLoading && !authenticatedFaculty) {
            return <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>;
        }

        if (!department) {
            return (
            <div className="text-center py-16 border-2 border-dashed rounded-lg bg-card flex flex-col items-center gap-4">
                <h3 className="text-xl font-semibold">Select your Department</h3>
                <p className="text-muted-foreground mt-2">
                Please select your department to log in.
                </p>
                <DepartmentSelector selectedDepartment={department} />
            </div>
            );
        }

        if (!authenticatedFaculty) {
            return <LoginForm department={department} onLoginSuccess={handleLoginSuccess} />;
        }

        if (isLoading || !filteredRequests) {
          return <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>;
        }
        
        return <AuthenticatedView 
          faculty={authenticatedFaculty} 
          filteredRequests={filteredRequests}
          onLogout={handleLogout} 
          refreshData={() => refreshData(authenticatedFaculty.id)}
        />;
    })()}
    </DashboardPage>
  );
}
