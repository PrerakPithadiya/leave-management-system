
import type { ObjectId } from 'mongodb';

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
  _id?: ObjectId; // MongoDB ID
  id: string; // String version of _id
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
}

export interface Faculty {
  _id?: ObjectId;
  id: string; // For username/login purposes
  name: string;
  username: string;
  password: string;
  department: Department;
  totalLeaves: number;
  leavesUsed: number;
  photoUrl?: string;
}

export interface Hod {
  _id?: ObjectId;
  name: string;
  department: Department;
  username: string;
  password: string;
  photoUrl?: string;
}

export interface Principal {
  _id?: ObjectId;
  name: string;
  department: Department;
  username: string;
  password: string;
  photoUrl?: string;
}

export interface Student {
  _id?: ObjectId;
  id: string; // Registration number
  name: string;
  username: string;
  password: string;
  department: Department;
  photoUrl?: string;
}

export interface SemesterAttendance {
    semester: number;
    held: number;
    attended: number;
}

export interface Attendance {
    _id?: ObjectId;
    studentId: string;
    semesters: SemesterAttendance[];
}

export interface Announcement {
    _id?: ObjectId;
    id: string;
    title: string;
    content: string;
    date: string;
    department: Department | 'All';
    creatorName: string;
    creatorRole: 'Faculty' | 'HOD' | 'Principal';
}

export interface SubjectGrade {
    name: string;
    grade: string;
}

export interface SemesterGrades {
    semester: number;
    subjects: SubjectGrade[];
}

export interface StudentGrades {
    _id?: ObjectId;
    id: string;
    studentId: string;
    semesters: SemesterGrades[];
}

    