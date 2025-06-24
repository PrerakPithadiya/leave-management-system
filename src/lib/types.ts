export type LeaveStatus =
  | 'Pending HOD Approval'
  | 'Pending Principal Approval'
  | 'Approved'
  | 'Rejected'
  | 'Withdrawn';

export type LeaveType = 'Sick Leave' | 'Casual Leave' | 'Earned Leave' | 'Maternity Leave';

export interface LeaveRequest {
  id: string;
  facultyId: string;
  name: string;
  department: string;
  leaveType: LeaveType;
  startDate: Date;
  endDate: Date;
  reason: string;
  status: LeaveStatus;
  hodRemarks?: string;
  principalRemarks?: string;
  createdAt: Date;
}
