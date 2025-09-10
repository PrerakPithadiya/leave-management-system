
import type { Principal, Department } from '@/lib/types';
import { unstable_noStore as noStore } from 'next/cache';
import { getDb } from './mongodb';
import { Collection } from 'mongodb';

async function getPrincipalCollection(): Promise<Collection<Principal>> {
    const db = await getDb();
    return db.collection<Principal>('principals');
}

export async function getPrincipals(): Promise<Principal[]> {
    noStore();
    const collection = await getPrincipalCollection();
    return await collection.find({}).toArray();
}

export async function getPrincipalByDepartment(department: Department): Promise<Principal | undefined> {
    noStore();
    const collection = await getPrincipalCollection();
    const principal = await collection.findOne({ department });
    if (!principal) return undefined;
    return principal;
}

export async function updatePrincipal(username: string, data: Partial<Principal>): Promise<Principal | undefined> {
    noStore();
    const collection = await getPrincipalCollection();
    const result = await collection.findOneAndUpdate(
        { username: username },
        { $set: data },
        { returnDocument: 'after' }
    );
    return result || undefined;
}
