
'use server';

import { revalidatePath } from 'next/cache';
import { summarizeLeaveRequest, type SummarizeLeaveRequestInput } from '@/ai/flows/leave-request-summarization';
import { addLeaveRequest, updateLeaveRequestStatus, deleteLeaveRequest, getLeaveRequests } from '@/lib/store';
import { getFacultyByDepartment, getFacultyById, updateFacultyLeave } from '@/lib/faculty-store';
import type { LeaveType, LeaveStatus, Department, Faculty } from '@/lib/types';
import { unstable_noStore as noStore } from 'next/cache';
import { differenceInCalendarDays } from 'date-fns';

export async function getFacultyLeaveRequests(department: Department) {
  noStore();
  const requests = await getLeaveRequests({ department });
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

export async function addRequest(data: {
  facultyId: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  region: string;
}) {
  const faculty = await getFacultyById(data.facultyId);
  if (!faculty) {
    throw new Error('Faculty not found.');
  }

  const startDate = new Date(data.startDate);
  const endDate = new Date(data.endDate);
  const duration = differenceInCalendarDays(endDate, startDate) + 1;
  const remainingLeaves = faculty.totalLeaves - faculty.leavesUsed;

  if (duration <= 0) {
    throw new Error('End date must be after or the same as the start date.');
  }

  if (duration > remainingLeaves) {
    throw new Error(`You only have ${remainingLeaves} leaves remaining. You cannot request ${duration} days.`);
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
