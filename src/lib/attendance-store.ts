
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
    const attendance = await collection.findOne({ studentId });
    if (!attendance) {
        return null;
    }
    return attendance;
}

