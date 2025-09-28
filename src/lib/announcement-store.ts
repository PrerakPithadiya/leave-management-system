
import type { Announcement, Department } from '@/lib/types';
import { unstable_noStore as noStore } from 'next/cache';
import { getDb } from './mongodb';
import { Collection, WithId } from 'mongodb';

async function getAnnouncementCollection(): Promise<Collection<Announcement>> {
    const db = await getDb();
    return db.collection<Announcement>('announcements');
}

function toPlainObject(doc: WithId<Announcement>): Announcement {
    const { _id, ...rest } = doc;
    return {
        id: _id.toString(),
        ...rest
    };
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

    return announcements.map(toPlainObject);
}
