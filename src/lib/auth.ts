
// This is a mock authentication system for prototyping purposes.
// In a real application, passwords should never be stored in plaintext.
// Authentication should be handled by a secure, server-side service.

import type { Department, Faculty, Hod, Principal } from './types';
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

export const hodCredentials: Record<Department, { name: string; username: string; password: string }> = {
  'Computer Science and Engineering (CSE)': { name: 'Dr. Alok Sharma', username: 'CSE000', password: 'CSEHOD000' },
  'Electronics and Communication Engineering (ECE)': { name: 'Prof. Deepa Menon', username: 'ECE000', password: 'ECEHOD000' },
  'Electrical and Electronics Engineering (EEE)': { name: 'Prof. Geeta Singh', username: 'EEE000', password: 'EEEHOD000' },
  'Mechanical Engineering (MECH)': { name: 'Dr. Vikram Roy', username: 'MECH000', password: 'MECHHOD000' },
  'Civil Engineering (CIVIL)': { name: 'Dr. Rajesh Khanna', username: 'CIVIL000', password: 'CIVILHOD000' },
};

export async function checkHodCredentials(department: Department, username: string, password: string): Promise<Hod | null> {
  const creds = hodCredentials[department];
  if (creds && creds.username === username && creds.password === password) {
    return { name: creds.name, department: department };
  }
  return null;
}

export const principalCredentials: Record<Department, { name: string; username: string; password: string }> = {
    'Computer Science and Engineering (CSE)': { name: 'Ms. Anjali Sharma', username: 'CSE111', password: 'CSEPRL111' },
    'Electronics and Communication Engineering (ECE)': { name: 'Prof. Suresh Menon', username: 'ECE111', password: 'ECEPRL111' },
    'Electrical and Electronics Engineering (EEE)': { name: 'Mr. Rohit Kumar', username: 'EEE111', password: 'EEEPRL111' },
    'Mechanical Engineering (MECH)': { name: 'Ms. Divya Rao', username: 'MECH111', password: 'MECHPRL111' },
    'Civil Engineering (CIVIL)': { name: 'Dr. Neha Patel', username: 'CIVIL111', password: 'CIVILPRL111' },
};

export async function checkPrincipalCredentials(department: Department, username: string, password: string): Promise<Principal | null> {
    const creds = principalCredentials[department];
    if (creds && creds.username === username && creds.password === password) {
        return { name: creds.name };
    }
    return null;
}
