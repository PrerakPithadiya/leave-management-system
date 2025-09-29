

import type { Announcement, Department } from '@/lib/types';
import { unstable_noStore as noStore } from 'next/cache';
import { getDb } from './mongodb';
import { Collection, ObjectId, WithId } from 'mongodb';

async function getAnnouncementCollection(): Promise<Collection<Omit<Announcement, 'id'>>> {
    const db = await getDb();
    return db.collection<Omit<Announcement, 'id'>>('announcements');
}

function toPlainObject(doc: WithId<Omit<Announcement, 'id'>>): Announcement {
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

export async function addAnnouncement(announcement: Omit<Announcement, 'id' | '_id'>): Promise<Announcement> {
    noStore();
    const collection = await getAnnouncementCollection();
    const result = await collection.insertOne(announcement);
    return {
        ...announcement,
        id: result.insertedId.toString(),
    };
}
