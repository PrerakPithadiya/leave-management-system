
import type { LeaveRequest, LeaveStatus, Department } from '@/lib/types';
import { unstable_noStore as noStore } from 'next/cache';
import { getMonth, getYear } from 'date-fns';
import { getDb } from './mongodb';
import { Collection, ObjectId } from 'mongodb';

async function getLeaveRequestCollection(): Promise<Collection<LeaveRequest>> {
  const db = await getDb();
  return db.collection<LeaveRequest>('leaveRequests');
}

export async function getLeaveRequests(
  filters?: Partial<{ status: LeaveStatus; facultyId: string; department: Department; year: string; month: string }>
): Promise<LeaveRequest[]> {
  noStore();
  const collection = await getLeaveRequestCollection();
  
  const query: any = {};

  if (filters) {
    if (filters.status) {
      query.status = filters.status;
    }
    if (filters.facultyId) {
      query.facultyId = filters.facultyId;
    }
    if (filters.department) {
      query.department = filters.department;
    }
    if (filters.year && filters.year !== 'all') {
        const year = parseInt(filters.year, 10);
        const startDate = new Date(year, 0, 1);
        const endDate = new Date(year + 1, 0, 1);

        if (filters.month && filters.month !== 'all') {
            const month = parseInt(filters.month, 10) - 1; // month is 0-indexed
            const monthStartDate = new Date(year, month, 1);
            const monthEndDate = new Date(year, month + 1, 1);
            query.startDate = { $gte: monthStartDate, $lt: monthEndDate };
        } else {
            query.startDate = { $gte: startDate, $lt: endDate };
        }
    }
  }

  const requests = await collection.find(query).sort({ createdAt: -1 }).toArray();
  
  return requests.map(req => ({
      ...req,
      id: req._id.toString(),
  }));
}

export async function getLeaveRequestById(id: string): Promise<LeaveRequest | undefined> {
  noStore();
  const collection = await getLeaveRequestCollection();
  try {
    const request = await collection.findOne({ _id: new ObjectId(id) as any });
    if (!request) return undefined;
    return { ...request, id: request._id.toString() };
  } catch (error) {
    return undefined; // Invalid ObjectId format
  }
}

export async function addLeaveRequest(request: Omit<LeaveRequest, 'id' | '_id' | 'createdAt' | 'status'>): Promise<LeaveRequest> {
    noStore();
    const collection = await getLeaveRequestCollection();
    const newRequest: Omit<LeaveRequest, 'id' | '_id'> = {
        ...request,
        createdAt: new Date(),
        status: 'Pending HOD Approval',
        leaveSession: request.leaveSession || 'fullDay',
    };
    const result = await collection.insertOne(newRequest as any);
    return { ...newRequest, id: result.insertedId.toString() };
}

export async function deleteLeaveRequest(id: string): Promise<void> {
  noStore();
  const collection = await getLeaveRequestCollection();
  await collection.deleteOne({ _id: new ObjectId(id) as any });
}

export async function updateLeaveRequestStatus(
  id:string,
  status: LeaveStatus,
  remarks: { hodRemarks?: string; principalRemarks?: string }
): Promise<LeaveRequest | undefined> {
  noStore();
  const collection = await getLeaveRequestCollection();
  const update: any = { $set: { status } };
  if (remarks.hodRemarks) {
      update.$set.hodRemarks = remarks.hodRemarks;
  }
  if (remarks.principalRemarks) {
      update.$set.principalRemarks = remarks.principalRemarks;
  }
  
  const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) as any },
      update,
      { returnDocument: 'after' }
  );

  const updatedDoc = result;
  if (!updatedDoc) return undefined;
  
  return { ...updatedDoc, id: updatedDoc._id.toString() };
}
