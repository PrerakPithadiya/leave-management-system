
'use client';

import { useEffect, useState } from 'react';
import { getStudentAttendance } from '@/app/actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Loader2, Percent } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SemesterAttendance } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function AttendanceTracker({ studentId }: { studentId: string }) {
  const [allSemestersAttendance, setAllSemestersAttendance] = useState<SemesterAttendance[] | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<number | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchAttendance() {
      setIsLoading(true);
      try {
        const data = await getStudentAttendance(studentId);
        if (data && data.semesters && data.semesters.length > 0) {
          const sortedSemesters = [...data.semesters].sort((a, b) => b.semester - a.semester);
          setAllSemestersAttendance(sortedSemesters);
          setSelectedSemester(sortedSemesters[0].semester); // Default to the latest semester
        } else {
          setAllSemestersAttendance([]);
        }
      } catch (error) {
        console.error('Failed to fetch attendance:', error);
        setAllSemestersAttendance(null);
      } finally {
        setIsLoading(false);
      }
    }
    fetchAttendance();
  }, [studentId]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Attendance</CardTitle>
          <CardDescription>Loading attendance records...</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center items-center h-24">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }
  
  const currentSemesterData = allSemestersAttendance?.find(s => s.semester === selectedSemester);

  if (!allSemestersAttendance || allSemestersAttendance.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Attendance</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Attendance data is not available.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle className="flex items-center gap-2">
                    <Percent className="w-6 h-6 text-primary" />
                    Attendance
                </CardTitle>
                <CardDescription className="pt-1.5">Your attendance record across all semesters.</CardDescription>
            </div>
            <Select onValueChange={(value) => setSelectedSemester(Number(value))} defaultValue={String(selectedSemester)}>
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Select Semester" />
                </SelectTrigger>
                <SelectContent>
                    {allSemestersAttendance.map(s => (
                        <SelectItem key={s.semester} value={String(s.semester)}>
                            Semester {s.semester}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!currentSemesterData ? (
             <p className="text-muted-foreground">Attendance data not available for the selected semester.</p>
        ) : (
            <>
                <div className="flex justify-between items-baseline">
                    <p className="text-sm text-muted-foreground">Overall Percentage</p>
                    <p className={cn("text-3xl font-bold", (currentSemesterData.held > 0 ? (currentSemesterData.attended / currentSemesterData.held) * 100 : 0) >= 75 ? 'text-green-600' : (currentSemesterData.held > 0 ? (currentSemesterData.attended / currentSemesterData.held) * 100 : 0) >= 50 ? 'text-yellow-600' : 'text-red-600')}>{((currentSemesterData.attended / currentSemesterData.held) * 100).toFixed(1)}%</p>
                </div>
                <Progress value={(currentSemesterData.attended / currentSemesterData.held) * 100} />
                <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Attended: {currentSemesterData.attended}</span>
                    <span>Total Classes: {currentSemesterData.held}</span>
                </div>
                {(currentSemesterData.held > 0 ? (currentSemesterData.attended / currentSemesterData.held) * 100 : 0) < 75 && (
                    <p className="text-xs text-red-600 text-center">
                        Your attendance is below the required 75%. Please attend classes regularly.
                    </p>
                )}
            </>
        )}
      </CardContent>
    </Card>
  );
}
