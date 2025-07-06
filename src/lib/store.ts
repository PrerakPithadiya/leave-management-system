
import type { LeaveRequest, LeaveStatus, Department } from '@/lib/types';
import { promises as fs } from 'fs';
import path from 'path';
import { unstable_noStore as noStore } from 'next/cache';
import { getMonth, getYear } from 'date-fns';

// Path to the data file
const dataPath = path.join(process.cwd(), 'src', 'data', 'leave-requests.json');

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
    // If file doesn't exist, return empty array
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        const initialData: LeaveRequest[] = [];
        await writeData(initialData);
        return initialData;
    }
    throw error;
  }
}

export async function getLeaveRequests(
  filters?: Partial<{ status: LeaveStatus; facultyId: string; department: Department; year: string; month: string }>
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
    if (filters.year && filters.year !== 'all') {
      const year = parseInt(filters.year, 10);
      filteredRequests = filteredRequests.filter(req => getYear(req.startDate) === year);

      if (filters.month && filters.month !== 'all') {
        const month = parseInt(filters.month, 10);
        // getMonth is 0-indexed, so subtract 1
        filteredRequests = filteredRequests.filter(req => getMonth(req.startDate) === month - 1);
      }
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
    leaveSession: request.leaveSession || 'fullDay',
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
