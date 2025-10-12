
'use client';

import { useEffect, useState } from 'react';
import type { Faculty, Hod, Principal, Department, Student } from '@/lib/types';
import { Loader2, UserCircle, Building, Briefcase, BookOpen } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChangePasswordForm } from './change-password-form';
import { LeaveHistoryTable } from './leave-history-table';
import { getFacultyDataAction, getHodDataAction, getPrincipalDataAction, getStudentDataAction, updateUserProfilePhoto } from '../actions';
import { ProfilePhotoEditor } from './profile-photo-editor';
import { Separator } from '@/components/ui/separator';
import { GradesView } from './grades-view';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

type UserData = Omit<Faculty, 'password'> | Omit<Hod, 'password'> | Omit<Principal, 'password'> | Omit<Student, 'password'>;
type UserRole = 'faculty' | 'hod' | 'principal' | 'student';

export function ProfileClient() {
  const [role, setRole] = useState<UserRole | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const router = useRouter();


  useEffect(() => {
    const fetchUserData = async () => {
      setIsLoading(true);
      const userRole = sessionStorage.getItem('authenticated_user_role') as UserRole | null;
      setRole(userRole);

      let data: UserData | null = null;
      try {
        if (userRole === 'faculty') {
          const facultyId = sessionStorage.getItem('authenticated_faculty_Id');
          if (facultyId) data = (await getFacultyDataAction(facultyId)) || null;
        } else if (userRole === 'hod') {
          const department = sessionStorage.getItem('authenticated_hod_department') as Department;
          if (department) {
            data = (await getHodDataAction(department)) || null;
          }
        } else if (userRole === 'principal') {
          const department = sessionStorage.getItem('authenticated_principal_department') as Department;
          if (department) {
            data = (await getPrincipalDataAction(department)) || null;
          }
        } else if (userRole === 'student') {
            const studentId = sessionStorage.getItem('authenticated_student_Id');
            if (studentId) data = (await getStudentDataAction(studentId)) || null;
        }
      } catch (error) {
        console.error("Failed to fetch user data:", error);
      }
      
      setUserData(data);
      setIsLoading(false);
    };

    fetchUserData();
  }, []);
  
  const handlePhotoUpdate = async (newPhotoUrl: string) => {
    if (!userData || !role) return false;
    const departmentForAction = (userData as any).department as Department | undefined;

    try {
        const result = await updateUserProfilePhoto(role, userData.username, departmentForAction, newPhotoUrl);
        if (result.success) {
            toast({ title: 'Success', description: 'Profile photo updated.' });
            // Update local state to immediately show the new photo
            setUserData(prev => prev ? { ...prev, photoUrl: newPhotoUrl } : null);
            router.refresh(); // Revalidate server-side caches
            return true;
        } else {
            toast({ variant: 'destructive', title: 'Error', description: result.message });
            return false;
        }
    } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'An unexpected error occurred.' });
        return false;
    }
  };

  const handlePhotoRemove = async () => {
    if (!userData || !role) return false;
    
    try {
      // Call the same update function with an empty string
      const result = await updateUserProfilePhoto(role, userData.username, (userData as any).department, '');
      
      if (result.success) {
        toast({ title: 'Success', description: 'Profile photo removed.' });
        // Update local state immediately
        setUserData(prev => prev ? { ...prev, photoUrl: '' } : null);
        router.refresh();
        return true;
      } else {
        toast({ variant: 'destructive', title: 'Error', description: result.message });
        return false;
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'An unexpected error occurred.' });
      return false;
    }
  };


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
  const facultyUser = role === 'faculty' ? (userData as Omit<Faculty, 'password'>) : null;
  const studentUser = role === 'student' ? (userData as Omit<Student, 'password'>) : null;
  
  return (
    <div className="grid md:grid-cols-3 gap-8 items-start">
        <div className="md:col-span-1 space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>Profile</CardTitle>
                    <CardDescription>Your personal information and photo.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <ProfilePhotoEditor 
                        role={role}
                        username={userData.username}
                        department={departmentForAction}
                        currentPhotoUrl={(userData as any).photoUrl}
                        name={userData.name}
                        onPhotoUpdated={handlePhotoUpdate}
                        onPhotoRemoved={handlePhotoRemove}
                    />
                    <Separator />
                     <div className="space-y-4 text-sm">
                        <div className="flex items-center gap-3">
                            <UserCircle className="w-5 h-5 text-muted-foreground"/>
                            <div>
                                <p className="text-muted-foreground text-xs">Name</p>
                                <p className="font-medium">{userData.name}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Briefcase className="w-5 h-5 text-muted-foreground"/>
                            <div>
                                <p className="text-muted-foreground text-xs">Role</p>
                                <p className="font-medium capitalize">{role}</p>
                            </div>
                        </div>
                        {departmentForAction && (
                        <div className="flex items-center gap-3">
                            <Building className="w-5 h-5 text-muted-foreground"/>
                            <div>
                                <p className="text-muted-foreground text-xs">Department</p>
                                <p className="font-medium">{departmentForAction}</p>
                            </div>
                        </div>
                        )}
                        {(facultyUser || studentUser) && (
                        <div className="flex items-center gap-3">
                            <BookOpen className="w-5 h-5 text-muted-foreground"/>
                            <div>
                                <p className="text-muted-foreground text-xs">{role === 'faculty' ? 'Faculty ID' : 'Student ID'}</p>
                                <p className="font-medium">{studentUser?.id || facultyUser?.id}</p>
                            </div>
                        </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
        <div className="md:col-span-2 space-y-8">
            {role !== 'student' && <ChangePasswordForm role={role} username={userData.username} department={departmentForAction} />}
            {role === 'faculty' && facultyUser && <LeaveHistoryTable facultyId={facultyUser.id} />}
            {role === 'student' && studentUser && <GradesView studentId={studentUser.id} department={studentUser.department} />}
        </div>
    </div>
  );
}
