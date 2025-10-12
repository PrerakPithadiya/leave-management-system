
'use client';

import type { Student } from '@/lib/types';
import { GradesView } from '../profile/grades-view';
import { AttendanceTracker } from './attendance-tracker';
import { Announcements } from './announcements';
import { CourseAdvisor } from './course-advisor';

export function StudentDashboardContent({ student }: { student: Omit<Student, 'password'> }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      <div className="lg:col-span-2 space-y-8">
        <GradesView studentId={student.id} department={student.department} />
        <CourseAdvisor student={student} />
      </div>
      <div className="space-y-8">
        <AttendanceTracker studentId={student.id} />
        <Announcements department={student.department} />
      </div>
    </div>
  );
}

    