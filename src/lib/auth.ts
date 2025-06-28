
// This is a mock authentication system for prototyping purposes.
// In a real application, passwords should never be stored in plaintext.
// Authentication should be handled by a secure, server-side service.

import type { Department, Faculty } from './types';
import { departmentTypes } from './types';
import { getFaculty } from './faculty-store';

export const departmentPasswords: Record<Department, string> = {
  'Computer Science and Engineering (CSE)': 'computer@123',
  'Electronics and Communication Engineering (ECE)': 'electronics@123',
  'Electrical and Electronics Engineering (EEE)': 'electrical@123',
  'Mechanical Engineering (MECH)': 'mechanical@123',
  'Civil Engineering (CIVIL)': 'civil@123',
};

export function checkPassword(department: Department, password: string): boolean {
  if (departmentTypes.includes(department)) {
    return departmentPasswords[department] === password;
  }
  return false;
}

export async function checkFacultyCredentials(username: string, password: string): Promise<Faculty | null> {
  const facultyList = await getFaculty();
  const faculty = facultyList.find(f => f.username === username);
  if (faculty && faculty.password === password) {
    return faculty;
  }
  return null;
}
