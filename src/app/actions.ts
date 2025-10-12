
'use server';

import { revalidatePath } from 'next/cache';
import { summarizeLeaveRequest, type SummarizeLeaveRequestInput } from '@/ai/flows/leave-request-summarization';
import { suggestRemark, type SuggestRemarkInput } from '@/ai/flows/suggest-remark-flow';
import { suggestCourses as suggestCoursesFlow, type SuggestCoursesInput } from '@/ai/flows/suggest-courses-flow';
import { addLeaveRequest, updateLeaveRequestStatus, deleteLeaveRequest, getLeaveRequests, getLeaveRequestById } from '@/lib/store';
import { getFacultyByDepartment, getFacultyById, updateFaculty, updateFacultyLeave } from '@/lib/faculty-store';
import { getHodByDepartment, updateHod } from '@/lib/hod-store';
import { getPrincipalByDepartment, updatePrincipal } from '@/lib/principal-store';
import { getStudentById, updateStudent } from '@/lib/student-store';
import type { LeaveType, LeaveStatus, Department, Faculty, Hod, Principal, Student, Attendance, Announcement, StudentGrades } from '@/lib/types';
import { unstable_noStore as noStore } from 'next/cache';
import { differenceInCalendarDays, subMonths, format, getMonth, getYear } from 'date-fns';
import { checkFacultyCredentials, checkHodCredentials, checkPrincipalCredentials, checkStudentCredentials } from '@/lib/auth';
import { getAttendanceByStudentId } from '@/lib/attendance-store';
import { getAnnouncementsByDepartment, addAnnouncement } from '@/lib/announcement-store';
import { getGradesByStudentId } from '@/lib/grades-store';

export async function authenticateFaculty(credentials: { username: string; password: string }): Promise<Omit<Faculty, 'password'> | null> {
    const faculty = await checkFacultyCredentials(credentials.username, credentials.password);
    if (!faculty) return null;
    
    // Manually construct a plain object to ensure it's serializable
    const facultyData = {
        id: faculty.id.toString(),
        name: faculty.name,
        username: faculty.username,
        department: faculty.department,
        totalLeaves: faculty.totalLeaves,
        leavesUsed: faculty.leavesUsed,
        photoUrl: faculty.photoUrl
    };
    return facultyData;
}

export async function authenticateHod(department: Department, credentials: { username: string; password: string }): Promise<Hod | null> {
    const hod = await checkHodCredentials(department, credentials.username, credentials.password);
    if (!hod) return null;
    const { password, ...hodData } = hod;
    return JSON.parse(JSON.stringify(hodData));
}

export async function authenticatePrincipal(department: Department, credentials: { username: string; password: string }): Promise<Principal | null> {
    const principal = await checkPrincipalCredentials(department, credentials.username, credentials.password);
    if (!principal) return null;
    const { password, ...principalData } = principal;
    return JSON.parse(JSON.stringify(principalData));
}

export async function authenticateStudent(credentials: { username: string; password: string }): Promise<Omit<Student, 'password'> | null> {
    const student = await checkStudentCredentials(credentials.username, credentials.password);
    if (!student) return null;
    
    const studentData = {
        id: student.id.toString(),
        name: student.name,
        username: student.username,
        department: student.department,
        photoUrl: student.photoUrl
    };
    return studentData;
}

export async function getFacultyLeaveRequests(filters: { department?: Department, facultyId?: string, year?: string, month?: string }) {
  noStore();
  const requests = await getLeaveRequests(filters);
  return JSON.parse(JSON.stringify(requests));
}

export async function getFacultyByDepartmentAction(department: Department): Promise<Faculty[]> {
    const faculty = await getFacultyByDepartment(department);
    return faculty.map(({ password, ...rest}) => rest);
}

export async function getFacultyDataAction(facultyId: string): Promise<Omit<Faculty, 'password'> | undefined> {
    const faculty = await getFacultyById(facultyId);
    if (!faculty) return undefined;
    const { password, ...facultyData } = faculty;
    return JSON.parse(JSON.stringify(facultyData));
}

export async function getStudentDataAction(studentId: string): Promise<Omit<Student, 'password'> | undefined> {
    const student = await getStudentById(studentId);
    if (!student) return undefined;
    const { password, ...studentData } = student;
    return JSON.parse(JSON.stringify(studentData));
}


export async function getHodDataAction(department: Department): Promise<Omit<Hod, 'password'> | undefined> {
    const hod = await getHodByDepartment(department);
    if (!hod) return undefined;
    const { password, ...hodData } = hod;
    return JSON.parse(JSON.stringify(hodData));
}

export async function getPrincipalDataAction(department: Department): Promise<Omit<Principal, 'password'> | undefined> {
    const principal = await getPrincipalByDepartment(department);
    if (!principal) return undefined;
    const { password, ...principalData } = principal;
    return JSON.parse(JSON.stringify(principalData));
}

export async function changePasswordAction(
    role: 'faculty' | 'hod' | 'principal',
    username: string,
    department: Department | undefined,
    oldPassword: string,
    newPassword: string
): Promise<{ success: boolean; message: string }> {
    if (role === 'faculty') {
        const faculty = await checkFacultyCredentials(username, oldPassword);
        if (!faculty) {
            return { success: false, message: 'Current password is incorrect.' };
        }
        await updateFaculty(username, { password: newPassword });
        return { success: true, message: 'Password updated successfully.' };
    }

    if (role === 'hod' && department) {
        const hod = await checkHodCredentials(department, username, oldPassword);
        if (!hod) {
            return { success: false, message: 'Current password is incorrect.' };
        }
        await updateHod(username, { password: newPassword });
        return { success: true, message: 'Password updated successfully.' };
    }
    
    if (role === 'principal' && department) {
        const principal = await checkPrincipalCredentials(department, username, oldPassword);
        if (!principal) {
            return { success: false, message: 'Current password is incorrect.' };
        }
        await updatePrincipal(username, { password: newPassword });
        return { success: true, message: 'Password updated successfully.' };
    }

    return { success: false, message: 'Invalid role or missing department information.' };
}

export async function updateUserProfilePhoto(
    role: 'faculty' | 'hod' | 'principal' | 'student',
    username: string,
    department: Department | undefined,
    photoUrl: string,
): Promise<{ success: boolean; message: string }> {
    try {
        if (role === 'faculty') {
            await updateFaculty(username, { photoUrl });
        } else if (role === 'hod' && department) {
            await updateHod(username, { photoUrl });
        } else if (role === 'principal' && department) {
            await updatePrincipal(username, { photoUrl });
        } else if (role === 'student') {
            await updateStudent(username, { photoUrl });
        } else {
            return { success: false, message: 'Invalid role or missing information.' };
        }
        revalidatePath('/profile');
        revalidatePath('/faculty', 'layout');
        revalidatePath('/hod', 'layout');
        revalidatePath('/principal', 'layout');
        revalidatePath('/student', 'layout');
        return { success: true, message: 'Profile photo updated successfully.' };
    } catch (error) {
        console.error('Error updating profile photo:', error);
        return { success: false, message: 'An unexpected error occurred.' };
    }
}


export async function getSummary(input: SummarizeLeaveRequestInput) {
  const { summary } = await summarizeLeaveRequest(input);
  return { summary };
}

export async function getSuggestedRemark(input: SuggestRemarkInput) {
  const { remark } = await suggestRemark(input);
  return { remark };
}

export async function addRequest(data: {
  facultyId: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
}) {
  const faculty = await getFacultyById(data.facultyId);
  if (!faculty) {
    throw new Error('Faculty not found.');
  }

  const startDate = new Date(data.startDate);
  const endDate = new Date(data.endDate);

  let duration = differenceInCalendarDays(endDate, startDate) + 1;

  if (duration <= 0) {
    throw new Error('End date must be after or the same as the start date.');
  }
  
  if (getMonth(startDate) !== getMonth(endDate)) {
    throw new Error('Leave requests cannot span across multiple months. Please submit separate requests for each month.');
  }

  if (duration > 2) {
    throw new Error('Leave requests cannot exceed 2 days at a time.');
  }
  
  const remainingLeaves = faculty.totalLeaves - faculty.leavesUsed;
  if (duration > remainingLeaves) {
    throw new Error(`You only have ${remainingLeaves} leaves remaining for the year. You cannot request ${duration} days.`);
  }

  await addLeaveRequest({
    ...data,
    startDate,
    endDate,
    duration,
    name: faculty.name,
    department: faculty.department,
  });

  revalidatePath('/faculty');
  revalidatePath('/hod');
  revalidatePath('/principal');
}

export async function deleteRequest(requestId: string) {
  const request = await getLeaveRequestById(requestId);
  
  if (request && request.status === 'Approved') {
    await updateFacultyLeave(request.facultyId, -request.duration);
  }

  await deleteLeaveRequest(requestId);
  revalidatePath('/faculty');
  revalidatePath('/hod');
  revalidatePath('/principal');
}

export async function updateRequest(
  requestId: string,
  action: 'approve' | 'reject',
  remarks: string | undefined,
  role: 'hod' | 'principal'
) {
  let newStatus: 'Pending Principal Approval' | 'Approved' | 'Rejected by HOD' | 'Rejected by Principal' | undefined;
  let remarksPayload: { hodRemarks?: string; principalRemarks?: string } = {};

  if (role === 'hod') {
    newStatus = action === 'approve' ? 'Pending Principal Approval' : 'Rejected by HOD';
    if(remarks) remarksPayload.hodRemarks = remarks;
  } else if (role === 'principal') {
    newStatus = action === 'approve' ? 'Approved' : 'Rejected by Principal';
    if(remarks) remarksPayload.principalRemarks = remarks;
  }

  if (newStatus) {
    if (newStatus === 'Approved') {
        const request = await getLeaveRequestById(requestId);
        if (request) {
            await updateFacultyLeave(request.facultyId, request.duration);
        }
    }
    await updateLeaveRequestStatus(requestId, newStatus, remarksPayload);
    revalidatePath('/hod');
    revalidatePath('/principal');
    revalidatePath('/faculty');
  }
}

export async function getLeaveAnalyticsByType(department: Department) {
  noStore();
  const requests = await getLeaveRequests({ department });
  const analytics: { [key: string]: number } = {};

  for (const request of requests) {
    if (analytics[request.leaveType]) {
      analytics[request.leaveType]++;
    } else {
      analytics[request.leaveType] = 1;
    }
  }

  return Object.entries(analytics).map(([leaveType, count]) => ({
    name: leaveType,
    value: count,
  }));
}

export async function getLeaveAnalyticsByStatus(department: Department) {
  noStore();
  const requests = await getLeaveRequests({ department });
  const analytics: { [key in LeaveStatus]?: number } = {};

  for (const request of requests) {
    if (analytics[request.status]) {
      analytics[request.status]!++;
    } else {
      analytics[request.status] = 1;
    }
  }

  return Object.entries(analytics)
    .map(([status, count]) => ({
      name: status,
      value: count,
    }))
    .sort((a, b) => b.value - a.value);
}

export async function getLeaveAnalyticsByMonth(department: Department) {
  noStore();
  const requests = await getLeaveRequests({ department });
  const currentYear = new Date().getFullYear();

  const monthCounts: { month: Date; approved: number; pending: number; rejected: number }[] = Array.from({ length: 12 }, (_, i) => ({
    month: new Date(currentYear, i, 1),
    approved: 0,
    pending: 0,
    rejected: 0,
  }));
  
  requests.forEach(request => {
    const requestDate = new Date(request.startDate);
    if (getYear(requestDate) === currentYear) {
        const monthIndex = getMonth(requestDate);
        if (monthCounts[monthIndex]) {
            if (request.status === 'Approved') {
                monthCounts[monthIndex].approved++;
            } else if (request.status.startsWith('Pending')) {
                monthCounts[monthIndex].pending++;
            } else if (request.status.startsWith('Rejected')) {
                monthCounts[monthIndex].rejected++;
            }
        }
    }
  });

  return monthCounts.map(data => ({ 
      month: format(data.month, 'MMM'), 
      approved: data.approved,
      pending: data.pending,
      rejected: data.rejected
  }));
}

export async function getFacultyLeaveBalanceSummary(department: Department) {
    noStore();
    const faculty = await getFacultyByDepartment(department);
    const summary = faculty.reduce((acc, f) => {
        acc.totalLeaves += f.totalLeaves;
        acc.leavesUsed += f.leavesUsed;
        return acc;
    }, { totalLeaves: 0, leavesUsed: 0 });

    const leavesRemaining = summary.totalLeaves - summary.leavesUsed;

    return [
        { name: 'Remaining', value: leavesRemaining, fill: 'hsl(var(--chart-2))' },
        { name: 'Used', value: summary.leavesUsed, fill: 'hsl(var(--chart-5))' },
    ];
}

export async function getFacultyLeaveBalances(department: Department) {
    noStore();
    const faculty = await getFacultyByDepartment(department);
    const balances = faculty.map(f => ({
        name: f.name,
        leavesUsed: f.leavesUsed,
        totalLeaves: f.totalLeaves,
        remainingLeaves: f.totalLeaves - f.leavesUsed,
    }));
    // Sort by remaining leaves, ascending
    return balances.sort((a, b) => a.remainingLeaves - b.remainingLeaves);
}

// Student-specific actions
export async function getStudentAttendance(studentId: string): Promise<Attendance | null> {
    noStore();
    return await getAttendanceByStudentId(studentId);
}

export async function getStudentGrades(studentId: string): Promise<StudentGrades | null> {
    noStore();
    return await getGradesByStudentId(studentId);
}

export async function getAnnouncements(department: Department) {
    noStore();
    return await getAnnouncementsByDepartment(department);
}

export async function suggestCourses(input: SuggestCoursesInput) {
    return await suggestCoursesFlow(input);
}

export async function createAnnouncementAction(data: {
    title: string;
    content: string;
    department: Department;
    creatorName: string;
    creatorRole: 'Faculty' | 'HOD' | 'Principal';
}) {
    await addAnnouncement({
        ...data,
        date: new Date().toISOString(),
    });
    // Revalidate the path for the student dashboard of the specific department
    revalidatePath(`/student?department=${encodeURIComponent(data.department)}`, 'page');
}

    