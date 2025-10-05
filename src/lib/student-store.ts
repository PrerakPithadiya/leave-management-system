
'use server';

import type { Student } from '@/lib/types';
import { unstable_noStore as noStore } from 'next/cache';
import { getDb } from './mongodb';
import { Collection, WithId } from 'mongodb';

async function getStudentCollection(): Promise<Collection<Student>> {
    const db = await getDb();
    return db.collection<Student>('students');
}

function toPlainObject(doc: WithId<Student>): Student {
    // This helper function now correctly preserves the original `id` field
    // from the document, instead of overwriting it with the `_id`.
    // It returns a plain object that is safe to pass to client components.
    const { _id, ...rest } = doc;
    return {
        ...rest, // This includes the original `id` like "CSE101"
        id: rest.id, // Explicitly keep the original ID
    };
}

export async function getStudents(): Promise<Student[]> {
    noStore();
    const collection = await getStudentCollection();
    const students = await collection.find({}).toArray();
    return students.map(toPlainObject);
}

export async function getStudentsByDepartment(department: string): Promise<Student[]> {
    noStore();
    const collection = await getStudentCollection();
    const students = await collection.find({ department }).toArray();
    return students.map(toPlainObject);
}

export async function getStudentById(id: string): Promise<Student | undefined> {
    noStore();
    const collection = await getStudentCollection();
    // In this mock, the username is the student ID (registration number).
    const student = await collection.findOne({ $or: [{ id: id }, { username: id }] });
    if (!student) return undefined;

    // The key fix: Ensure the returned object is a plain object with the correct ID.
    return toPlainObject(student);
}

export async function updateStudent(username: string, data: Partial<Student>): Promise<Student | undefined> {
    noStore();
    const collection = await getStudentCollection();
    const result = await collection.findOneAndUpdate(
        { username: username },
        { $set: data },
        { returnDocument: 'after' }
    );
    const updatedDoc = result;
    if (!updatedDoc) return undefined;
    return toPlainObject(updatedDoc);
}
