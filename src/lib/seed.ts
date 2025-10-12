
import { getDb } from './mongodb';
import { Faculty, Hod, Principal, LeaveRequest, Student, Attendance, Announcement, StudentGrades } from './types';
import facultyData from '@/data/users/faculty.json';
import hodData from '@/data/users/hods.json';
import principalData from '@/data/users/principals.json';
import leaveRequestsData from '@/data/operations/leave-requests.json';
import studentData from '@/data/users/students.json';
import attendanceData from '@/data/academics/attendance-data.json';
import gradesData from '@/data/academics/grades-data.json';
import { ObjectId } from 'mongodb';
import fs from 'fs/promises';
import path from 'path';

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
    await db.collection('students').deleteMany({});
    console.log('Clearing existing attendance collection...');
    await db.collection('attendance').deleteMany({});
    console.log('Clearing existing announcements collection...');
    await db.collection('announcements').deleteMany({});
    console.log('Clearing existing grades collection...');
    await db.collection('grades').deleteMany({});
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
    // Ensure the `id` from the JSON is preserved.
    const studentResult = await studentCollection.insertMany(studentData as any[]);
    console.log(`Seeded ${studentResult.insertedCount} students.`);

    // Seed Attendance
    console.log('Seeding attendance data...');
    const attendanceCollection = db.collection<Omit<Attendance, 'id'>>('attendance');
    const attendanceResult = await attendanceCollection.insertMany(attendanceData as any[]);
    console.log(`Seeded ${attendanceResult.insertedCount} attendance records.`);

    // Seed Grades
    console.log('Seeding grades data...');
    const gradesCollection = db.collection<Omit<StudentGrades, 'id'>>('grades');
    const gradesResult = await gradesCollection.insertMany(gradesData as any[]);
    console.log(`Seeded ${gradesResult.insertedCount} grade records.`);

    // Seed Announcements from multiple files
    console.log('Seeding announcement data...');
    const announcementCollection = db.collection<Omit<Announcement, 'id'>>('announcements');
    const announcementsDir = path.join(process.cwd(), 'src', 'data', 'academics', 'announcements');
    const announcementFiles = await fs.readdir(announcementsDir);
    let allAnnouncements: Omit<Announcement, 'id'>[] = [];

    for (const file of announcementFiles) {
      if (file.endsWith('.json')) {
        const filePath = path.join(announcementsDir, file);
        const fileContent = await fs.readFile(filePath, 'utf-8');
        const announcements = JSON.parse(fileContent);
        allAnnouncements = allAnnouncements.concat(announcements);
      }
    }

    if (allAnnouncements.length > 0) {
      const announcementResult = await announcementCollection.insertMany(allAnnouncements as any[]);
      console.log(`Seeded ${announcementResult.insertedCount} announcements.`);
    } else {
      console.log('No announcements found to seed.');
    }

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

