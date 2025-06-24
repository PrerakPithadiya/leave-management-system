import type { LeaveRequest, LeaveStatus, Department } from '@/lib/types';
import { promises as fs } from 'fs';
import path from 'path';
import { unstable_noStore as noStore } from 'next/cache';

// Path to the data file
const dataPath = path.join(process.cwd(), 'src', 'data', 'leave-requests.json');

// Initial data to seed the store if it doesn't exist
const getInitialData = (): LeaveRequest[] => [
  {
    id: '1',
    facultyId: 'F001',
    name: 'Dr. Evelyn Reed',
    department: 'Computer Science and Engineering (CSE)',
    leaveType: 'Sick Leave',
    startDate: new Date('2025-06-22T19:54:29.532Z'),
    endDate: new Date('2025-06-26T19:54:29.533Z'),
    reason: 'Suffering from viral fever and need to rest.',
    status: 'Pending HOD Approval',
    createdAt: new Date('2025-06-21T19:54:29.533Z'),
  },
  {
    id: '2',
    facultyId: 'F002',
    name: 'Prof. Samuel Greene',
    department: 'Computer Science and Engineering (CSE)',
    leaveType: 'Casual Leave',
    startDate: new Date('2025-06-29T19:54:29.533Z'),
    endDate: new Date('2025-07-01T19:54:29.533Z'),
    reason: 'Attending a family function out of town.',
    status: 'Pending HOD Approval',
    createdAt: new Date('2025-06-23T19:54:29.533Z'),
  },
  {
    id: '3',
    facultyId: 'F003',
    name: 'Dr. Anya Sharma',
    department: 'Electronics and Communication Engineering (ECE)',
    leaveType: 'Earned Leave',
    startDate: new Date('2025-07-04T19:54:29.533Z'),
    endDate: new Date('2025-07-14T19:54:29.533Z'),
    reason: 'Personal trip to the mountains.',
    status: 'Pending Principal Approval',
    hodRemarks: 'Approved. Please ensure all lectures are covered.',
    createdAt: new Date('2025-06-19T19:54:29.533Z'),
  },
  {
    id: '4',
    facultyId: 'F004',
    name: 'Prof. Ben Carter',
    department: 'Electronics and Communication Engineering (ECE)',
    leaveType: 'Sick Leave',
    startDate: new Date('2025-06-14T19:54:29.533Z'),
    endDate: new Date('2025-06-16T19:54:29.533Z'),
    reason: 'Recovering from a minor surgery.',
    status: 'Approved',
    hodRemarks: 'Approved.',
    principalRemarks: 'Approved. Wish you a speedy recovery.',
    createdAt: new Date('2025-06-12T19:54:29.533Z'),
  },
  {
    id: '5',
    facultyId: 'F001',
    name: 'Dr. Evelyn Reed',
    department: 'Computer Science and Engineering (CSE)',
    leaveType: 'Casual Leave',
    startDate: new Date('2025-06-04T19:54:29.533Z'),
    endDate: new Date('2025-06-05T19:54:29.533Z'),
    reason: 'Personal emergency.',
    status: 'Rejected by HOD',
    hodRemarks: 'Rejected due to upcoming exam schedule.',
    createdAt: new Date('2025-06-02T19:54:29.533Z'),
  },
];

async function writeData(data: LeaveRequest[]): Promise<void> {
  const dir = path.dirname(dataPath);
  await fs.mkdir(dir, { recursive: true });
  // Dates are automatically converted to ISO strings with JSON.stringify
  await fs.writeFile(dataPath, JSON.stringify(data, null, 2), 'utf-8');
}

async function readData(): Promise<LeaveRequest[]> {
  try {
    const fileContent = await fs.readFile(dataPath, 'utf-8');
    const requests = JSON.parse(fileContent);
    // Convert date strings back to Date objects
    return requests.map((req: any) => ({
      ...req,
      startDate: new Date(req.startDate),
      endDate: new Date(req.endDate),
      createdAt: new Date(req.createdAt),
    }));
  } catch (error) {
    // If file doesn't exist, create it with initial data
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      const initialData = getInitialData();
      await writeData(initialData);
      return initialData;
    }
    throw error;
  }
}

export async function getLeaveRequests(
  filters?: Partial<{ status: LeaveStatus; facultyId: string; department: Department }>
): Promise<LeaveRequest[]> {
  noStore();
  const requests = await readData();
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
  const requests = await readData();
  return requests.find(req => req.id === id);
}

export async function addLeaveRequest(request: Omit<LeaveRequest, 'id' | 'createdAt' | 'status'>): Promise<LeaveRequest> {
  noStore();
  const requests = await readData();
  const newRequest: LeaveRequest = {
    ...request,
    id: (requests.length > 0 ? Math.max(...requests.map(r => parseInt(r.id))) + 1 : 1).toString(),
    createdAt: new Date(),
    status: 'Pending HOD Approval',
  };
  const updatedRequests = [newRequest, ...requests];
  await writeData(updatedRequests);
  return newRequest;
}

export async function deleteLeaveRequest(id: string): Promise<void> {
  noStore();
  const requests = await readData();
  const updatedRequests = requests.filter((req) => req.id !== id);
  await writeData(updatedRequests);
}

export async function updateLeaveRequestStatus(
  id: string,
  status: LeaveStatus,
  remarks: { hodRemarks?: string; principalRemarks?: string }
): Promise<LeaveRequest | undefined> {
  noStore();
  const requests = await readData();
  const requestIndex = requests.findIndex(req => req.id === id);
  if (requestIndex !== -1) {
    if (remarks.hodRemarks) {
      requests[requestIndex].hodRemarks = remarks.hodRemarks;
    }
    if (remarks.principalRemarks) {
      requests[requestIndex].principalRemarks = remarks.principalRemarks;
    }
    requests[requestIndex].status = status;
    await writeData(requests);
    return requests[requestIndex];
  }
  return undefined;
}
