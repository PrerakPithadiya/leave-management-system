
'use server';

import { revalidatePath } from 'next/cache';
import { summarizeLeaveRequest, type SummarizeLeaveRequestInput } from '@/ai/flows/leave-request-summarization';
import { suggestRemark, type SuggestRemarkInput } from '@/ai/flows/suggest-remark-flow';
import { addLeaveRequest, updateLeaveRequestStatus, deleteLeaveRequest, getLeaveRequests } from '@/lib/store';
import { getFacultyByDepartment, getFacultyById, updateFacultyLeave } from '@/lib/faculty-store';
import type { LeaveType, LeaveStatus, Department, Faculty, Hod, Principal } from '@/lib/types';
import { unstable_noStore as noStore } from 'next/cache';
import { differenceInCalendarDays, subMonths, format, startOfMonth, getMonth } from 'date-fns';
import { checkFacultyCredentials, checkHodCredentials, checkPrincipalCredentials } from '@/lib/auth';

export async function authenticateFaculty(credentials: { username: string; password: string }): Promise<Faculty | null> {
    const faculty = await checkFacultyCredentials(credentials.username, credentials.password);
    return faculty ? JSON.parse(JSON.stringify(faculty)) : null;
}

export async function authenticateHod(department: Department, credentials: { username: string; password: string }): Promise<Hod | null> {
    const hod = await checkHodCredentials(department, credentials.username, credentials.password);
    return hod ? JSON.parse(JSON.stringify(hod)) : null;
}

export async function authenticatePrincipal(department: Department, credentials: { username: string; password: string }): Promise<Principal | null> {
    const principal = await checkPrincipalCredentials(department, credentials.username, credentials.password);
    return principal ? JSON.parse(JSON.stringify(principal)) : null;
}

export async function getFacultyLeaveRequests(filters: { department?: Department, facultyId?: string }) {
  noStore();
  const requests = await getLeaveRequests(filters);
  return JSON.parse(JSON.stringify(requests));
}

export async function getFacultyByDepartmentAction(department: Department): Promise<Faculty[]> {
    return getFacultyByDepartment(department);
}

export async function getFacultyDataAction(facultyId: string): Promise<Faculty | undefined> {
    return getFacultyById(facultyId);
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

  if (getMonth(startDate) !== getMonth(endDate)) {
    throw new Error('Leave requests cannot span across multiple months. Please submit separate requests.');
  }

  const duration = differenceInCalendarDays(endDate, startDate) + 1;

  if (duration <= 0) {
    throw new Error('End date must be after or the same as the start date.');
  }
  
  const remainingLeaves = faculty.totalLeaves - faculty.leavesUsed;
  if (duration > remainingLeaves) {
    throw new Error(`You only have ${remainingLeaves} leaves remaining for the year. You cannot request ${duration} days.`);
  }

  const allFacultyRequests = await getLeaveRequests({ facultyId: data.facultyId });
  const activeRequests = allFacultyRequests.filter(req => 
    !req.status.startsWith('Rejected') && req.status !== 'Withdrawn'
  );

  const requestDate = new Date(startDate);
  const requestMonth = getMonth(requestDate);
  const requestYear = requestDate.getFullYear();

  const prevMonthDate = subMonths(requestDate, 1);
  const prevMonth = getMonth(prevMonthDate);
  const prevMonthYear = prevMonthDate.getFullYear();

  const leavesInPreviousMonth = activeRequests
    .filter(req => {
        const reqDate = new Date(req.startDate);
        return getMonth(reqDate) === prevMonth && reqDate.getFullYear() === prevMonthYear;
    })
    .reduce((total, req) => total + req.duration, 0);

  if (leavesInPreviousMonth >= 2) {
    throw new Error("You have already used this month's leave allowance by taking two leaves last month. Your next available leave is next month.");
  }
  
  const leavesInCurrentMonth = activeRequests
    .filter(req => {
        const reqDate = new Date(req.startDate);
        return getMonth(reqDate) === requestMonth && reqDate.getFullYear() === requestYear;
    })
    .reduce((total, req) => total + req.duration, 0);
  
  if (leavesInCurrentMonth + duration > 2) {
    throw new Error(`You cannot take more than 2 days of leave in a single month. You have already taken/requested ${leavesInCurrentMonth} days this month.`);
  }

  await addLeaveRequest({
    ...data,
    startDate,
    endDate,
    duration,
    name: faculty.name,
    department: faculty.department,
  });

  await updateFacultyLeave(data.facultyId, duration);

  revalidatePath('/faculty');
  revalidatePath('/hod');
  revalidatePath('/principal');
}

export async function deleteRequest(requestId: string) {
  // Note: This doesn't currently refund the leave days. 
  // A more robust implementation would handle that.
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
    await updateLeaveRequestStatus(requestId, newStatus, remarksPayload);
    // Note: If a request is rejected, the leave days should be refunded to the faculty.
    // This logic is not implemented yet for simplicity.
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

export async function getLeaveAnalyticsByMonth(department: Department) {
  noStore();
  const requests = await getLeaveRequests({ department });
  const monthCounts: { [key: string]: { month: Date, count: number } } = {};
  
  // Initialize last 12 months
  for (let i = 11; i >= 0; i--) {
    const date = subMonths(new Date(), i);
    const monthKey = format(date, 'yyyy-MM');
    monthCounts[monthKey] = { month: startOfMonth(date), count: 0 };
  }
  
  requests.forEach(request => {
    // We need to parse the date since it comes as string from JSON
    const requestDate = new Date(request.createdAt);
    const monthKey = format(requestDate, 'yyyy-MM');
    if (monthCounts[monthKey]) {
        monthCounts[monthKey].count++;
    }
  });

  return Object.values(monthCounts)
    .sort((a, b) => a.month.getTime() - b.month.getTime())
    .map(data => ({ month: format(data.month, 'MMM'), count: data.count }));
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
