
import { getDb } from './mongodb';
import { Faculty, Hod, Principal, LeaveRequest, Student } from './types';
import facultyData from '@/data/faculty-data.json';
import hodData from '@/data/hod-data.json';
import principalData from '@/data/principal-data.json';
import leaveRequestsData from '@/data/leave-requests.json';
import studentData from '@/data/student-data.json';
import { ObjectId } from 'mongodb';

async function seedDatabase() {
  try {
    console.log('Attempting to connect to the database...');
    const db = await getDb();
    console.log('Database connection successful.');

    // Use a sequence to ensure collections are handled correctly.
    console.log('Clearing existing faculty collection...');
    await db.collection('faculty').deleteMany({});
    console.log('Clearing existing hods collection...');
    await db.collection('hods').deleteMany({});
    console.log('Clearing existing principals collection...');
    await db.collection('principals').deleteMany({});
    console.log('Clearing existing leaveRequests collection...');
    await db.collection('leaveRequests').deleteMany({});
    console.log('Clearing existing students collection...');
    // This will create the collection if it doesn't exist
    await db.collection('students').deleteMany({});
    console.log('All specified collections cleared.');

    // Seed Faculty
    console.log('Seeding faculty data...');
    const facultyCollection = db.collection<Omit<Faculty, 'id'>>('faculty');
    const facultyResult = await facultyCollection.insertMany(facultyData as Omit<Faculty, 'id'>[]);
    console.log(`Seeded ${facultyResult.insertedCount} faculty members.`);

    // Seed HODs
    console.log('Seeding HOD data...');
    const hodCollection = db.collection<Omit<Hod, 'id'>>('hods');
    const hodResult = await hodCollection.insertMany(hodData as Omit<Hod, 'id'>[]);
    console.log(`Seeded ${hodResult.insertedCount} HODs.`);

    // Seed Principals
    console.log('Seeding principal data...');
    const principalCollection = db.collection<Omit<Principal, 'id'>>('principals');
    const principalResult = await principalCollection.insertMany(principalData as Omit<Principal, 'id'>[]);
    console.log(`Seeded ${principalResult.insertedCount} principals.`);
    
    // Seed Students
    console.log('Seeding student data...');
    const studentCollection = db.collection<Omit<Student, 'id'>>('students');
    const studentResult = await studentCollection.insertMany(studentData as Omit<Student, 'id'>[]);
    console.log(`Seeded ${studentResult.insertedCount} students.`);

    // Seed Leave Requests
    console.log('Seeding leave request data...');
    const leaveRequestCollection = db.collection<Omit<LeaveRequest, 'id'>>('leaveRequests');
    const formattedLeaveRequests = leaveRequestsData.map(req => ({
      ...req,
      startDate: new Date(req.startDate),
      endDate: new Date(req.endDate),
      createdAt: new Date(req.createdAt),
      ...(ObjectId.isValid(req.id) ? { _id: new ObjectId(req.id) } : {}),
    }));

    if (formattedLeaveRequests.length > 0) {
        const leaveRequestsResult = await leaveRequestCollection.insertMany(formattedLeaveRequests as any[]);
        console.log(`Seeded ${leaveRequestsResult.insertedCount} leave requests.`);
    } else {
        console.log('No leave requests to seed.');
    }

    console.log('\nDatabase seeding completed successfully!');
  } catch (error) {
    console.error('An error occurred during database seeding:', error);
  } finally {
    process.exit(0);
  }
}

seedDatabase();
