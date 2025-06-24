import type { LeaveRequest, LeaveStatus, LeaveType } from '@/lib/types';
import { add, sub } from 'date-fns';

let requests: LeaveRequest[] = [
  {
    id: '1',
    facultyId: 'F001',
    name: 'Dr. Evelyn Reed',
    department: 'Computer Science',
    leaveType: 'Sick Leave',
    startDate: sub(new Date(), { days: 2 }),
    endDate: add(new Date(), { days: 2 }),
    reason: 'Suffering from viral fever and need to rest.',
    status: 'Pending HOD Approval',
    createdAt: sub(new Date(), { days: 3 }),
  },
  {
    id: '2',
    facultyId: 'F002',
    name: 'Prof. Samuel Greene',
    department: 'Computer Science',
    leaveType: 'Casual Leave',
    startDate: add(new Date(), { days: 5 }),
    endDate: add(new Date(), { days: 7 }),
    reason: 'Attending a family function out of town.',
    status: 'Pending HOD Approval',
    createdAt: sub(new Date(), { days: 1 }),
  },
  {
    id: '3',
    facultyId: 'F003',
    name: 'Dr. Anya Sharma',
    department: 'Physics',
    leaveType: 'Earned Leave',
    startDate: add(new Date(), { days: 10 }),
    endDate: add(new Date(), { days: 20 }),
    reason: 'Personal trip to the mountains.',
    status: 'Pending Principal Approval',
    hodRemarks: 'Approved. Please ensure all lectures are covered.',
    createdAt: sub(new Date(), { days: 5 }),
  },
  {
    id: '4',
    facultyId: 'F004',
    name: 'Prof. Ben Carter',
    department: 'Physics',
    leaveType: 'Sick Leave',
    startDate: sub(new Date(), { days: 10 }),
    endDate: sub(new Date(), { days: 8 }),
    reason: 'Recovering from a minor surgery.',
    status: 'Approved',
    hodRemarks: 'Approved.',
    principalRemarks: 'Approved. Wish you a speedy recovery.',
    createdAt: sub(new Date(), { days: 12 }),
  },
  {
    id: '5',
    facultyId: 'F001',
    name: 'Dr. Evelyn Reed',
    department: 'Computer Science',
    leaveType: 'Casual Leave',
    startDate: sub(new Date(), { days: 20 }),
    endDate: sub(new Date(), { days: 19 }),
    reason: 'Personal emergency.',
    status: 'Rejected',
    hodRemarks: 'Rejected due to upcoming exam schedule.',
    createdAt: sub(new Date(), { days: 22 }),
  },
];

import { unstable_noStore as noStore } from 'next/cache';

export async function getLeaveRequests(
  filters?: Partial<{ status: LeaveStatus; facultyId: string; department: string }>
): Promise<LeaveRequest[]> {
  noStore();
  let filteredRequests = requests;
  if (filters) {
    if (filters.status) {
      filteredRequests = filteredRequests.filter(req => req.status === filters.status);
    }
    if (filters.facultyId) {
      filteredRequests = filteredRequests.filter(req => req.facultyId === filters.facultyId);
    }
    if (filters.department) {
      filteredRequests = filteredRequests.filter(req => req.department === filters.department);
    }
  }
  return [...filteredRequests].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export async function getLeaveRequestById(id: string): Promise<LeaveRequest | undefined> {
  noStore();
  return requests.find(req => req.id === id);
}

export async function addLeaveRequest(request: Omit<LeaveRequest, 'id' | 'createdAt' | 'status'>): Promise<LeaveRequest> {
  noStore();
  const newRequest: LeaveRequest = {
    ...request,
    id: (requests.length + 1).toString(),
    createdAt: new Date(),
    status: 'Pending HOD Approval',
  };
  requests.unshift(newRequest);
  return newRequest;
}

export async function updateLeaveRequestStatus(
  id: string,
  status: LeaveStatus,
  remarks: { hodRemarks?: string; principalRemarks?: string }
): Promise<LeaveRequest | undefined> {
  noStore();
  const requestIndex = requests.findIndex(req => req.id === id);
  if (requestIndex !== -1) {
    if (remarks.hodRemarks) {
      requests[requestIndex].hodRemarks = remarks.hodRemarks;
    }
    if (remarks.principalRemarks) {
      requests[requestIndex].principalRemarks = remarks.principalRemarks;
    }
    requests[requestIndex].status = status;
    return requests[requestIndex];
  }
  return undefined;
}
