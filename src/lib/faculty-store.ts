
import type { Faculty } from '@/lib/types';
import { promises as fs } from 'fs';
import path from 'path';
import { unstable_noStore as noStore } from 'next/cache';

const dataPath = path.join(process.cwd(), 'src', 'data', 'faculty-data.json');

async function readData(): Promise<Faculty[]> {
    try {
        const fileContent = await fs.readFile(dataPath, 'utf-8');
        return JSON.parse(fileContent);
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
            return []; // Return empty if file doesn't exist
        }
        throw error;
    }
}

async function writeData(data: Faculty[]): Promise<void> {
    await fs.writeFile(dataPath, JSON.stringify(data, null, 2), 'utf-8');
}

export async function getFaculty(): Promise<Faculty[]> {
    noStore();
    return await readData();
}

export async function getFacultyByDepartment(department: string): Promise<Faculty[]> {
    noStore();
    const faculty = await readData();
    return faculty.filter(f => f.department === department);
}

export async function getFacultyById(id: string): Promise<Faculty | undefined> {
    noStore();
    const faculty = await readData();
    return faculty.find(f => f.id === id || f.username === id);
}

export async function updateFacultyLeave(id: string, daysUsed: number): Promise<Faculty | undefined> {
    noStore();
    const faculty = await readData();
    const facultyIndex = faculty.findIndex(f => f.id === id);
    if (facultyIndex !== -1) {
        faculty[facultyIndex].leavesUsed += daysUsed;
        await writeData(faculty);
        return faculty[facultyIndex];
    }
    return undefined;
}

export async function updateFaculty(username: string, data: Partial<Faculty>): Promise<Faculty | undefined> {
    noStore();
    const faculty = await readData();
    const facultyIndex = faculty.findIndex(f => f.username === username);
    if (facultyIndex !== -1) {
        faculty[facultyIndex] = { ...faculty[facultyIndex], ...data };
        await writeData(faculty);
        return faculty[facultyIndex];
    }
    return undefined;
}
