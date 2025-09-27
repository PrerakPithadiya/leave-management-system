
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { BookCheck } from 'lucide-react';

// Placeholder data for student grades. In a real app, this would come from a backend.
const gradesData = [
    { courseCode: 'CSE201', courseName: 'Data Structures', grade: 'A' },
    { courseCode: 'CSE202', courseName: 'Algorithms', grade: 'A-' },
    { courseCode: 'MAT201', courseName: 'Linear Algebra', grade: 'B+' },
    { courseCode: 'ECE201', courseName: 'Digital Logic Design', grade: 'A' },
    { courseCode: 'PHY201', courseName: 'Engineering Physics II', grade: 'B' },
    { courseCode: 'CSE301', courseName: 'Operating Systems', grade: 'A' },
    { courseCode: 'CSE302', courseName: 'Database Management Systems', grade: 'B+' },
];

export function GradesView() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
            <BookCheck className="w-6 h-6 text-primary" />
            <div>
                <CardTitle>My Grades</CardTitle>
                <CardDescription>A summary of your grades for the current semester.</CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="max-h-96">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Course Code</TableHead>
                  <TableHead>Course Name</TableHead>
                  <TableHead className="text-right">Grade</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {gradesData.map((grade) => (
                  <TableRow key={grade.courseCode}>
                    <TableCell className="font-medium">{grade.courseCode}</TableCell>
                    <TableCell>{grade.courseName}</TableCell>
                    <TableCell className="text-right font-semibold">{grade.grade}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
