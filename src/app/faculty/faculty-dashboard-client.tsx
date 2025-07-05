
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Loader2, LogOut } from 'lucide-react';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const getInitials = (name: string) => {
  const names = name.split(' ');
  if (names.length > 1) {
    return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};

function AuthenticatedView({
  faculty,
  year,
  month,
  onLogout,
}: {
  faculty: Omit<Faculty, 'password'>;
  year?: string;
  month?: string;
  onLogout: () => void;
}) {
  const [requests, setRequests] = useState<LeaveRequest[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshLeaveRequests = useCallback(() => {
    setIsLoading(true);
    getFacultyLeaveRequests({ facultyId: faculty.id, year, month }).then(data => {
      setRequests(data);
      setIsLoading(false);
    });
  }, [faculty.id, year, month]);

  useEffect(() => {
    refreshLeaveRequests();
  }, [refreshLeaveRequests]);

  if (isLoading) {
    return <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>;
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">Welcome, {faculty.name}</h3>
        <div className="flex items-center gap-2">
          <NewLeaveRequestDialog faculty={faculty} onLeaveRequestCreated={refreshLeaveRequests} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full">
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
      <div className="mt-6">
        {requests && <LeaveRequestTable requests={requests} role="faculty" onDelete={refreshLeaveRequests} />}
      </div>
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
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      setIsLoading(true);
      if (department) {
        const storedFacultyId = sessionStorage.getItem('authenticated_faculty_Id');
        const storedDepartment = sessionStorage.getItem('authenticated_faculty_Department');

        if (storedFacultyId && storedDepartment === department) {
          const faculty = await getFacultyDataAction(storedFacultyId);
          if (faculty) {
            setAuthenticatedFaculty(faculty);
          } else {
            // Clear session if user not found, forcing re-login
            sessionStorage.removeItem('authenticated_faculty_Id');
            sessionStorage.removeItem('authenticated_faculty_Department');
            setAuthenticatedFaculty(null);
          }
        } else {
          setAuthenticatedFaculty(null);
        }
      } else {
        setAuthenticatedFaculty(null);
      }
      setIsLoading(false);
    };
    checkAuth();
  }, [department]);

  const handleLoginSuccess = (faculty: Omit<Faculty, 'password'>) => {
    sessionStorage.setItem('authenticated_faculty_Id', faculty.id);
    sessionStorage.setItem('authenticated_faculty_Department', faculty.department);
    sessionStorage.setItem('authenticated_user_role', 'faculty');
    setAuthenticatedFaculty(faculty);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('authenticated_faculty_Id');
    sessionStorage.removeItem('authenticated_faculty_Department');
    sessionStorage.removeItem('authenticated_user_role');
    setAuthenticatedFaculty(null);
  };

  return (
    <DashboardPage
      title="Faculty Dashboard"
      actions={
        <div className="flex items-center gap-4">
          <LeaveFilter selectedYear={year} selectedMonth={month} disabled={!authenticatedFaculty || !department} />
          <DepartmentSelector selectedDepartment={department} />
        </div>
      }
    >
    {(() => {
        if (isLoading) {
            return <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>;
        }

        if (!department) {
            return (
            <div className="text-center py-16 border-2 border-dashed rounded-lg bg-card">
                <h3 className="text-xl font-semibold">Select your Department</h3>
                <p className="text-muted-foreground mt-2">
                Please select your department to log in.
                </p>
            </div>
            );
        }

        if (!authenticatedFaculty) {
            return <LoginForm department={department} onLoginSuccess={handleLoginSuccess} />;
        }

        return <AuthenticatedView faculty={authenticatedFaculty} year={year} month={month} onLogout={handleLogout} />;
    })()}
    </DashboardPage>
  );
}
