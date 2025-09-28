
import type { Announcement, Department } from '@/lib/types';
import { unstable_noStore as noStore } from 'next/cache';
import { getDb } from './mongodb';
import { Collection } from 'mongodb';

async function getAnnouncementCollection(): Promise<Collection<Announcement>> {
    const db = await getDb();
    return db.collection<Announcement>('announcements');
}

export async function getAnnouncementsByDepartment(department: Department): Promise<Announcement[]> {
    noStore();
    const collection = await getAnnouncementCollection();
    const announcements = await collection.find({
        $or: [
            { department: 'All' },
            { department: department }
        ]
    }).sort({ date: -1 }).toArray();

    return announcements.map(a => ({ ...a, id: a._id.toString() }));
}
