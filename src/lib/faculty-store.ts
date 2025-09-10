
import type { Faculty } from '@/lib/types';
import { unstable_noStore as noStore } from 'next/cache';
import { getDb } from './mongodb';
import { Collection } from 'mongodb';

async function getFacultyCollection(): Promise<Collection<Faculty>> {
    const db = await getDb();
    return db.collection<Faculty>('faculty');
}

export async function getFaculty(): Promise<Faculty[]> {
    noStore();
    const collection = await getFacultyCollection();
    const faculty = await collection.find({}).toArray();
    return faculty.map(f => ({ ...f, id: f._id.toString() }));
}

export async function getFacultyByDepartment(department: string): Promise<Faculty[]> {
    noStore();
    const collection = await getFacultyCollection();
    const faculty = await collection.find({ department }).toArray();
    return faculty.map(f => ({ ...f, id: f._id.toString() }));
}

export async function getFacultyById(id: string): Promise<Faculty | undefined> {
    noStore();
    const collection = await getFacultyCollection();
    const faculty = await collection.findOne({ $or: [{ id: id }, { username: id }] });
    if (!faculty) return undefined;
    return { ...faculty, id: faculty._id.toString() };
}

export async function updateFacultyLeave(id: string, daysUsed: number): Promise<Faculty | undefined> {
    noStore();
    const collection = await getFacultyCollection();
    const result = await collection.findOneAndUpdate(
        { id: id },
        { $inc: { leavesUsed: daysUsed } },
        { returnDocument: 'after' }
    );
    const updatedDoc = result;
    if (!updatedDoc) return undefined;
    return { ...updatedDoc, id: updatedDoc._id.toString() };
}

export async function updateFaculty(username: string, data: Partial<Faculty>): Promise<Faculty | undefined> {
    noStore();
    const collection = await getFacultyCollection();
    const result = await collection.findOneAndUpdate(
        { username: username },
        { $set: data },
        { returnDocument: 'after' }
    );
    const updatedDoc = result;
    if (!updatedDoc) return undefined;
    return { ...updatedDoc, id: updatedDoc._id.toString() };
}
