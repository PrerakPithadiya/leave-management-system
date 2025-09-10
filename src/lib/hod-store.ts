
import type { Hod, Department } from '@/lib/types';
import { unstable_noStore as noStore } from 'next/cache';
import { getDb } from './mongodb';
import { Collection } from 'mongodb';

async function getHodCollection(): Promise<Collection<Hod>> {
    const db = await getDb();
    return db.collection<Hod>('hods');
}

export async function getHods(): Promise<Hod[]> {
    noStore();
    const collection = await getHodCollection();
    return await collection.find({}).toArray();
}

export async function getHodByDepartment(department: Department): Promise<Hod | undefined> {
    noStore();
    const collection = await getHodCollection();
    const hod = await collection.findOne({ department });
    if (!hod) return undefined;
    return hod;
}

export async function updateHod(username: string, data: Partial<Hod>): Promise<Hod | undefined> {
    noStore();
    const collection = await getHodCollection();
    const result = await collection.findOneAndUpdate(
        { username: username },
        { $set: data },
        { returnDocument: 'after' }
    );
    return result || undefined;
}
