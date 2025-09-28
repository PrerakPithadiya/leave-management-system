
'use client';

import { useEffect, useState } from 'react';
import { getStudentAttendance } from '@/app/actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Loader2, Percent } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AttendanceTracker({ studentId }: { studentId: string }) {
  const [attendance, setAttendance] = useState<{ held: number; attended: number } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchAttendance() {
      setIsLoading(true);
      try {
        const data = await getStudentAttendance(studentId);
        setAttendance(data);
      } catch (error) {
        console.error('Failed to fetch attendance:', error);
        setAttendance(null);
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
          <CardDescription>Your attendance for this semester.</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center items-center h-24">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  if (!attendance) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Attendance</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Attendance data not available.</p>
        </CardContent>
      </Card>
    );
  }

  const percentage = attendance.held > 0 ? (attendance.attended / attendance.held) * 100 : 0;
  const colorClass = percentage >= 75 ? 'text-green-600' : percentage >= 50 ? 'text-yellow-600' : 'text-red-600';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <Percent className="w-6 h-6 text-primary" />
            Attendance
        </CardTitle>
        <CardDescription>Your attendance for this semester.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between items-baseline">
            <p className="text-sm text-muted-foreground">Overall Percentage</p>
            <p className={cn("text-3xl font-bold", colorClass)}>{percentage.toFixed(1)}%</p>
        </div>
        <Progress value={percentage} />
        <div className="flex justify-between text-sm text-muted-foreground">
            <span>Attended: {attendance.attended}</span>
            <span>Total Classes: {attendance.held}</span>
        </div>
        {percentage < 75 && (
            <p className="text-xs text-red-600 text-center">
                Your attendance is below the required 75%. Please attend classes regularly.
            </p>
        )}
      </CardContent>
    </Card>
  );
}
