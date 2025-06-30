
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Loader2, LogOut, User } from 'lucide-react';
import type { Department, LeaveRequest, Faculty } from '@/lib/types';
import { getFacultyLeaveRequests, getFacultyDataAction } from '@/app/actions';
import { LoginForm } from './login-form';
import { LeaveRequestCard } from '@/components/leave/leave-request-card';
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

function LeaveRequestList({ requests, onDelete }: { requests: LeaveRequest[], onDelete: () => void }) {
    if (requests.length === 0) {
        return (
          <div className="text-center py-16 border-2 border-dashed rounded-lg bg-card">
            <h3 className="text-xl font-semibold">No Leave Requests Found</h3>
            <p className="text-muted-foreground mt-2">You have not submitted any leave requests yet.</p>
          </div>
        );
    }
    
    // Dates are now strings, so we need to convert them back to Date objects for formatting.
    const parsedRequests = requests.map(r => ({
        ...r,
        startDate: new Date(r.startDate),
        endDate: new Date(r.endDate),
        createdAt: new Date(r.createdAt),
    }))

    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {parsedRequests.map((request) => (
            <LeaveRequestCard key={request.id} request={request} role="faculty" onDelete={onDelete} />
        ))}
        </div>
    );
}

function AuthenticatedView({ faculty, onLogout }: { faculty: Omit<Faculty, 'password'>; onLogout: () => void; }) {
    const [requests, setRequests] = useState<LeaveRequest[] | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const refreshLeaveRequests = useCallback(() => {
        setIsLoading(true);
        getFacultyLeaveRequests({ facultyId: faculty.id }).then(data => {
            setRequests(data);
            setIsLoading(false);
        });
    }, [faculty.id]);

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
                        <Button variant="outline" size="icon">
                          <User className="h-4 w-4" />
                          <span className="sr-only">User Menu</span>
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
                {requests && <LeaveRequestList requests={requests} onDelete={refreshLeaveRequests} />}
            </div>
        </>
    );
}

export function FacultyDashboardClient({ department }: { department?: Department }) {
  const [authenticatedFaculty, setAuthenticatedFaculty] = useState<Omit<Faculty, 'password'> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    setIsLoading(true);
    if (department) {
      const storedFacultyId = sessionStorage.getItem('authenticated_faculty_Id');
      const storedDepartment = sessionStorage.getItem('authenticated_faculty_Department');
      if (storedFacultyId && storedDepartment === department) {
        getFacultyDataAction(storedFacultyId).then(faculty => {
            if (faculty) {
                setAuthenticatedFaculty(faculty);
            }
            setIsLoading(false);
        })
      } else {
        setAuthenticatedFaculty(null);
        setIsLoading(false);
      }
    } else {
      setAuthenticatedFaculty(null);
      setIsLoading(false);
    }
  }, [department]);

  const handleLoginSuccess = (faculty: Omit<Faculty, 'password'>) => {
    sessionStorage.setItem('authenticated_faculty_Id', faculty.id);
    sessionStorage.setItem('authenticated_faculty_Department', faculty.department);
    sessionStorage.setItem('authenticated_user_role', 'faculty');
    sessionStorage.setItem('authenticated_user', JSON.stringify(faculty));
    setAuthenticatedFaculty(faculty);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('authenticated_faculty_Id');
    sessionStorage.removeItem('authenticated_faculty_Department');
    sessionStorage.removeItem('authenticated_user_role');
    sessionStorage.removeItem('authenticated_user');
    setAuthenticatedFaculty(null);
  };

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

  return <AuthenticatedView faculty={authenticatedFaculty} onLogout={handleLogout} />;
}
