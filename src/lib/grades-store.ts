
import type { StudentGrades } from '@/lib/types';
import { unstable_noStore as noStore } from 'next/cache';
import { getDb } from './mongodb';
import { Collection, WithId } from 'mongodb';

async function getGradesCollection(): Promise<Collection<Omit<StudentGrades, 'id'>>> {
    const db = await getDb();
    return db.collection<Omit<StudentGrades, 'id'>>('grades');
}

function toPlainObject(doc: WithId<Omit<StudentGrades, 'id'>>): StudentGrades {
    const { _id, ...rest } = doc;
    return {
        id: _id.toString(),
        ...rest
    };
}

export async function getGradesByStudentId(studentId: string): Promise<StudentGrades | null> {
    noStore();
    const collection = await getGradesCollection();
    const grades = await collection.findOne({ studentId });
    if (!grades) {
        return null;
    }
    // Return a plain object to avoid serialization issues
    return JSON.parse(JSON.stringify(toPlainObject(grades)));
}

    