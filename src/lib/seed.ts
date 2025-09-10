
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

    // Clear existing collections to avoid duplicates
    console.log('Clearing existing collections...');
    await Promise.all([
      db.collection('faculty').deleteMany({}),
      db.collection('hods').deleteMany({}),
      db.collection('principals').deleteMany({}),
      db.collection('leaveRequests').deleteMany({}),
      db.collection('students').deleteMany({}),
    ]);
    console.log('Collections cleared.');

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
    // Need to handle date strings and potential ObjectId strings
    const formattedLeaveRequests = leaveRequestsData.map(req => ({
      ...req,
      // Ensure dates are actual Date objects
      startDate: new Date(req.startDate),
      endDate: new Date(req.endDate),
      createdAt: new Date(req.createdAt),
      // If an `id` field exists and is a valid ObjectId string, convert it to _id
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
    // The MongoDB connection is managed globally, so we don't close it here
    // to allow the application to reuse the connection.
    // If this were a standalone script, you would close it.
    process.exit(0);
  }
}

seedDatabase();
