
import type { Principal, Department } from '@/lib/types';
import { promises as fs } from 'fs';
import path from 'path';
import { unstable_noStore as noStore } from 'next/cache';

const dataPath = path.join(process.cwd(), 'src', 'data', 'principal-data.json');

async function readData(): Promise<Principal[]> {
    try {
        const fileContent = await fs.readFile(dataPath, 'utf-8');
        return JSON.parse(fileContent);
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
            return [];
        }
        throw error;
    }
}

async function writeData(data: Principal[]): Promise<void> {
    await fs.writeFile(dataPath, JSON.stringify(data, null, 2), 'utf-8');
}

export async function getPrincipals(): Promise<Principal[]> {
    noStore();
    return await readData();
}

export async function getPrincipalByDepartment(department: Department): Promise<Principal | undefined> {
    noStore();
    const principals = await readData();
    return principals.find(p => p.department === department);
}

export async function updatePrincipal(username: string, data: Partial<Principal>): Promise<Principal | undefined> {
    noStore();
    const principals = await readData();
    const principalIndex = principals.findIndex(p => p.username === username);
    if (principalIndex !== -1) {
        principals[principalIndex] = { ...principals[principalIndex], ...data };
        await writeData(principals);
        return principals[principalIndex];
    }
    return undefined;
}
