
'use client';

import { useEffect, useState } from 'react';
import type { Faculty, Hod, Principal, Department } from '@/lib/types';
import { Loader2, UserCircle, Building, Briefcase } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChangePasswordForm } from './change-password-form';
import { LeaveHistoryTable } from './leave-history-table';
import { getFacultyDataAction, getHodDataAction, getPrincipalDataAction } from '../actions';

type UserData = Omit<Faculty, 'password'> | Omit<Hod, 'password'> | Omit<Principal, 'password'>;
type UserRole = 'faculty' | 'hod' | 'principal';

function UserInfoCard({ user, role }: { user: UserData; role: UserRole }) {
  const facultyUser = role === 'faculty' ? (user as Omit<Faculty, 'password'>) : null;
  const hodUser = role === 'hod' ? (user as Omit<Hod, 'password'>) : null;
  const principalUser = role === 'principal' ? (user as Omit<Principal, 'password'>) : null;

  const department = facultyUser?.department || hodUser?.department || principalUser?.department;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
            <UserCircle className="w-6 h-6 text-primary" />
            <div>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Your profile details.</CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent className="grid sm:grid-cols-2 gap-4 text-sm">
        <div className="flex items-center gap-2">
            <UserCircle className="w-4 h-4 text-muted-foreground"/>
            <div>
                <p className="text-muted-foreground text-xs">Name</p>
                <p className="font-medium">{user.name}</p>
            </div>
        </div>
        <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-muted-foreground"/>
            <div>
                <p className="text-muted-foreground text-xs">Role</p>
                <p className="font-medium capitalize">{role}</p>
            </div>
        </div>
        {department && (
          <div className="flex items-center gap-2">
              <Building className="w-4 h-4 text-muted-foreground"/>
              <div>
                  <p className="text-muted-foreground text-xs">Department</p>
                  <p className="font-medium">{department}</p>
              </div>
          </div>
        )}
        {facultyUser && (
           <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-muted-foreground"/>
              <div>
                  <p className="text-muted-foreground text-xs">Faculty ID</p>
                  <p className="font-medium">{facultyUser.id}</p>
              </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}


export function ProfileClient() {
  const [role, setRole] = useState<UserRole | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    const userRole = sessionStorage.getItem('authenticated_user_role') as UserRole | null;
    setRole(userRole);

    if (userRole === 'faculty') {
        const facultyId = sessionStorage.getItem('authenticated_faculty_Id');
        if (facultyId) {
            getFacultyDataAction(facultyId).then(data => setUserData(data || null));
        }
    } else if (userRole === 'hod') {
        const hodString = sessionStorage.getItem('authenticated_hod');
        if (hodString) {
            const hod: Hod = JSON.parse(hodString);
            getHodDataAction(hod.department).then(data => setUserData(data || null));
        }
    } else if (userRole === 'principal') {
        const principalString = sessionStorage.getItem('authenticated_principal');
        const department = sessionStorage.getItem('authenticated_principal_department') as Department;
        if (principalString && department) {
            getPrincipalDataAction(department).then(data => setUserData(data || null));
        }
    }
    
    setIsLoading(false);

  }, []);

  if (isLoading) {
    return <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>;
  }

  if (!role || !userData) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">Could not load user profile. Please log in again.</p>
      </div>
    );
  }

  const departmentForAction = (userData as any).department as Department | undefined;
  
  return (
    <div className="space-y-8">
      <UserInfoCard user={userData} role={role} />
      <ChangePasswordForm role={role} username={userData.username} department={departmentForAction} />
      {role === 'faculty' && <LeaveHistoryTable facultyId={(userData as Faculty).id} />}
    </div>
  );
}
