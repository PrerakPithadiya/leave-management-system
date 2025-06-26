'use server';

import { revalidatePath } from 'next/cache';
import { summarizeLeaveRequest, type SummarizeLeaveRequestInput } from '@/ai/flows/leave-request-summarization';
import { addLeaveRequest, updateLeaveRequestStatus, deleteLeaveRequest, getLeaveRequests } from '@/lib/store';
import type { LeaveType, LeaveStatus, Department } from '@/lib/types';
import { unstable_noStore as noStore } from 'next/cache';

export async function getFacultyLeaveRequests(department: Department) {
  noStore();
  // In a real app, you would have proper authentication and authorization checks here.
  // This is a simplified version for prototyping.
  const requests = await getLeaveRequests({ department });
  // Dates are not serializable, so we convert them to strings.
  return JSON.parse(JSON.stringify(requests));
}

export async function getSummary(input: SummarizeLeaveRequestInput) {
  const { summary } = await summarizeLeaveRequest(input);
  return { summary };
}

export async function addRequest(data: {
  name: string;
  department: Department;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
}) {
  // In a real app, you'd get facultyId from the session.
  // For now, we'll generate a random-ish one.
  const facultyId = `F${Math.floor(1000 + Math.random() * 9000)}`;
  await addLeaveRequest({
    ...data,
    startDate: new Date(data.startDate),
    endDate: new Date(data.endDate),
    facultyId,
  });
  revalidatePath('/faculty');
  revalidatePath('/hod');
  revalidatePath('/principal');
}

export async function deleteRequest(requestId: string) {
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
    revalidatePath('/hod');
    revalidatePath('/principal');
    revalidatePath('/faculty');
  }
}
