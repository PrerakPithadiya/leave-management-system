
import type { Hod, Department } from '@/lib/types';
import { promises as fs } from 'fs';
import path from 'path';
import { unstable_noStore as noStore } from 'next/cache';

const dataPath = path.join(process.cwd(), 'src', 'data', 'hod-data.json');

async function readData(): Promise<Hod[]> {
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

async function writeData(data: Hod[]): Promise<void> {
    await fs.writeFile(dataPath, JSON.stringify(data, null, 2), 'utf-8');
}

export async function getHods(): Promise<Hod[]> {
    noStore();
    return await readData();
}

export async function getHodByDepartment(department: Department): Promise<Hod | undefined> {
    noStore();
    const hods = await readData();
    return hods.find(h => h.department === department);
}

export async function updateHod(username: string, data: Partial<Hod>): Promise<Hod | undefined> {
    noStore();
    const hods = await readData();
    const hodIndex = hods.findIndex(h => h.username === username);
    if (hodIndex !== -1) {
        hods[hodIndex] = { ...hods[hodIndex], ...data };
        await writeData(hods);
        return hods[hodIndex];
    }
    return undefined;
}
