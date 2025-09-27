
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Loader2, LogOut } from 'lucide-react';
import type { Department, Student } from '@/lib/types';
import { getStudentDataAction } from '@/app/actions';
import { StudentLoginForm } from './student-login-form';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import Link from 'next/link';
import { DashboardPage } from '@/components/dashboard-page';
import { DepartmentSelector } from '../hod/department-selector';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getInitials } from '@/lib/utils';

function AuthenticatedView({
  student,
  onLogout,
}: {
  student: Omit<Student, 'password'>;
  onLogout: () => void;
}) {
  return (
    <>
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">Welcome, {student.name}</h3>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 rounded-full hover:bg-transparent">
              <Avatar className="h-10 w-10">
                <AvatarImage src={student.photoUrl} alt={student.name} />
                <AvatarFallback>{getInitials(student.name)}</AvatarFallback>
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
      <div className="mt-6 text-center py-16 border-2 border-dashed rounded-lg bg-card">
          <h3 className="text-2xl font-bold text-primary">Stay Tuned!</h3>
          <p className="text-muted-foreground mt-2 max-w-md mx-auto">
              Exciting features for course registration, grade viewing, and campus event updates are coming soon to your dashboard!
          </p>
      </div>
    </>
  );
}


export function StudentDashboardClient({
  department,
}: {
  department?: Department;
}) {
  const [authenticatedStudent, setAuthenticatedStudent] = useState<Omit<Student, 'password'> | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshData = useCallback(async (studentId: string) => {
    setIsLoading(true);
    try {
      const studentData = await getStudentDataAction(studentId);
      setAuthenticatedStudent(studentData || null);
    } catch (error) {
      console.error("Failed to refresh data:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    setIsLoading(true);
    if (department) {
      const storedStudentId = sessionStorage.getItem('authenticated_student_Id');
      const storedDepartment = sessionStorage.getItem('authenticated_student_Department');

      if (storedStudentId && storedDepartment === department) {
        refreshData(storedStudentId);
      } else {
        setAuthenticatedStudent(null);
        setIsLoading(false);
      }
    } else {
      setAuthenticatedStudent(null);
      setIsLoading(false);
    }
  }, [department, refreshData]);

  const handleLoginSuccess = (student: Omit<Student, 'password'>) => {
    sessionStorage.setItem('authenticated_student_Id', student.id);
    sessionStorage.setItem('authenticated_student_Department', student.department);
    sessionStorage.setItem('authenticated_user_role', 'student');
    setAuthenticatedStudent(student);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('authenticated_student_Id');
    sessionStorage.removeItem('authenticated_student_Department');
    sessionStorage.removeItem('authenticated_user_role');
    setAuthenticatedStudent(null);
  };

  return (
    <DashboardPage
      title="Student Dashboard"
      actions={
        <div className="flex items-center gap-4">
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

        if (!authenticatedStudent) {
            return <StudentLoginForm department={department} onLoginSuccess={handleLoginSuccess} />;
        }
        
        return <AuthenticatedView 
          student={authenticatedStudent} 
          onLogout={handleLogout} 
        />;
    })()}
    </DashboardPage>
  );
}
