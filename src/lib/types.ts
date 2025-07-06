
export type LeaveStatus =
  | 'Pending HOD Approval'
  | 'Pending Principal Approval'
  | 'Approved'
  | 'Rejected by HOD'
  | 'Rejected by Principal'
  | 'Withdrawn';

export const leaveTypes = [
  'Sick Leave',
  'Casual Leave',
  'Earned Leave',
  'Maternity Leave',
  'Paternity Leave',
  'Duty Leave',
  'Compensatory Off',
  'Leave Without Pay',
] as const;
export type LeaveType = typeof leaveTypes[number];

export const departmentTypes = [
  'Computer Science and Engineering (CSE)',
  'Electronics and Communication Engineering (ECE)',
  'Electrical and Electronics Engineering (EEE)',
  'Mechanical Engineering (MECH)',
  'Civil Engineering (CIVIL)',
] as const;
export type Department = typeof departmentTypes[number];

export interface LeaveRequest {
  id: string;
  facultyId: string;
  name: string;
  department: Department;
  leaveType: LeaveType;
  startDate: Date;
  endDate: Date;
  duration: number;
  reason: string;
  status: LeaveStatus;
  hodRemarks?: string;
  principalRemarks?: string;
  createdAt: Date;
  leaveSession?: 'fullDay' | 'firstHalf' | 'secondHalf';
}

export interface Faculty {
  id: string;
  name: string;
  username: string;
  password: string;
  department: Department;
  totalLeaves: number;
  leavesUsed: number;
  photoUrl?: string;
}

export interface Hod {
  name: string;
  department: Department;
  username: string;
  password: string;
  photoUrl?: string;
}

export interface Principal {
  name: string;
  department: Department;
  username: string;
  password: string;
  photoUrl?: string;
}
