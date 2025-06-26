'use client';

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import type { Department, LeaveRequest } from '@/lib/types';
import { getFacultyLeaveRequests } from '@/app/actions';
import { LoginForm } from './login-form';
import { LeaveRequestCard } from '@/components/leave/leave-request-card';
import { NewLeaveRequestDialog } from './new-leave-request-dialog';

function LeaveRequestList({ requests }: { requests: LeaveRequest[] }) {
    // Dates are now strings, so we need to convert them back to Date objects for formatting.
    const parsedRequests = requests.map(r => ({
        ...r,
        startDate: new Date(r.startDate),
        endDate: new Date(r.endDate),
        createdAt: new Date(r.createdAt),
    }))

  if (parsedRequests.length === 0) {
    return (
      <div className="text-center py-16 border-2 border-dashed rounded-lg bg-card">
        <h3 className="text-xl font-semibold">No Leave Requests Found</h3>
        <p className="text-muted-foreground mt-2">There are no leave requests in this department.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {parsedRequests.map((request) => (
        <LeaveRequestCard key={request.id} request={request} role="faculty" />
      ))}
    </div>
  );
}

function AuthenticatedView({ department }: { department: Department }) {
    const [requests, setRequests] = useState<LeaveRequest[] | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        getFacultyLeaveRequests(department).then(data => {
            setRequests(data);
            setIsLoading(false);
        });
    }, [department]);

    if (isLoading) {
        return <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>;
    }

    return (
        <>
            <div className="flex items-center justify-end">
                <NewLeaveRequestDialog department={department} />
            </div>
            <div className="mt-6">
                {requests && <LeaveRequestList requests={requests} />}
            </div>
        </>
    );
}

export function FacultyDashboardClient({ department }: { department?: Department }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  useEffect(() => {
    if (department) {
      const authenticatedDept = sessionStorage.getItem('authenticated_faculty_Department');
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
      sessionStorage.setItem('authenticated_faculty_Department', department);
      setIsAuthenticated(true);
    }
  };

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

  if (!isAuthenticated) {
    return <LoginForm department={department} onLoginSuccess={handleLoginSuccess} />;
  }

  return <AuthenticatedView department={department} />;
}
