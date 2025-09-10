
// This is a mock authentication system for prototyping purposes.
// In a real application, passwords should never be stored in plaintext.
// Authentication should be handled by a secure, server-side service.

import type { Department, Faculty, Hod, Principal, Student } from './types';
import { getFacultyById } from './faculty-store';
import { getHodByDepartment } from './hod-store';
import { getPrincipalByDepartment } from './principal-store';
import { getStudentById } from './student-store';

export async function checkFacultyCredentials(username: string, password: string): Promise<Faculty | null> {
  // In this mock, the username is the faculty ID.
  const faculty = await getFacultyById(username);
  if (faculty && faculty.password === password) {
    return faculty;
  }
  return null;
}

export async function checkHodCredentials(department: Department, username: string, password: string): Promise<Hod | null> {
  const hod = await getHodByDepartment(department);
  if (hod && hod.username === username && hod.password === password) {
    return hod;
  }
  return null;
}

export async function checkPrincipalCredentials(department: Department, username: string, password: string): Promise<Principal | null> {
    const principal = await getPrincipalByDepartment(department);
    if (principal && principal.username === username && principal.password === password) {
        return principal;
    }
    return null;
}

export async function checkStudentCredentials(username: string, password: string): Promise<Student | null> {
  const student = await getStudentById(username);
  if (student && student.password === password) {
    return student;
  }
  return null;
}
