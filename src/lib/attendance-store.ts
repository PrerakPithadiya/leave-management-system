
import type { Attendance } from '@/lib/types';
import { unstable_noStore as noStore } from 'next/cache';
import { getDb } from './mongodb';
import { Collection } from 'mongodb';

async function getAttendanceCollection(): Promise<Collection<Attendance>> {
    const db = await getDb();
    return db.collection<Attendance>('attendance');
}

export async function getAttendanceByStudentId(studentId: string): Promise<Attendance | null> {
    noStore();
    const collection = await getAttendanceCollection();
    // The attendance data uses studentId, not _id or a generic id field.
    const attendance = await collection.findOne({ studentId: studentId });
    if (!attendance) {
        return null;
    }
    return JSON.parse(JSON.stringify(attendance));
}
