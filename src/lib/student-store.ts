
import type { Student } from '@/lib/types';
import { unstable_noStore as noStore } from 'next/cache';
import { getDb } from './mongodb';
import { Collection } from 'mongodb';

async function getStudentCollection(): Promise<Collection<Student>> {
    const db = await getDb();
    return db.collection<Student>('students');
}

export async function getStudents(): Promise<Student[]> {
    noStore();
    const collection = await getStudentCollection();
    const students = await collection.find({}).toArray();
    return students.map(s => ({ ...s, id: s._id.toString() }));
}

export async function getStudentsByDepartment(department: string): Promise<Student[]> {
    noStore();
    const collection = await getStudentCollection();
    const students = await collection.find({ department }).toArray();
    return students.map(s => ({ ...s, id: s._id.toString() }));
}

export async function getStudentById(id: string): Promise<Student | undefined> {
    noStore();
    const collection = await getStudentCollection();
    // In this mock, the username is the student ID (registration number).
    const student = await collection.findOne({ $or: [{ id: id }, { username: id }] });
    if (!student) return undefined;
    return { ...student, id: student._id.toString() };
}
