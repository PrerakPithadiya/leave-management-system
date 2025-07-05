
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Faculty, LeaveRequest } from '@/lib/types';
import { getMonth, getYear } from 'date-fns';

const monthNames = [
  "January", "February", "March", "April", "May", "June", 
  "July", "August", "September", "October", "November", "December"
];

export function FacultyLeaveSummary({ faculty, requests }: { faculty: Omit<Faculty, 'password'>; requests: LeaveRequest[] }) {
    const { totalLeaves, leavesUsed } = faculty;
    const remainingLeaves = totalLeaves - leavesUsed;

    // A simplified assumption that leave is accrued evenly per month.
    const monthlyAllotment = totalLeaves > 0 ? totalLeaves / 12 : 0; 
    const currentYear = new Date().getFullYear();

    const leavesTakenByMonth = new Array(12).fill(0);
    
    // Aggregate leave taken by month for the current year
    requests
        .filter(r => getYear(new Date(r.startDate)) === currentYear)
        .forEach(r => {
            const month = getMonth(new Date(r.startDate));
            if (month >= 0 && month < 12) {
                leavesTakenByMonth[month] += r.duration;
            }
        });

    const unusedMonths: string[] = [];
    const currentMonthIndex = getMonth(new Date());

    // Only check past months of the current year for unused leave
    if (getYear(new Date()) === currentYear) {
      for (let i = 0; i < currentMonthIndex; i++) {
          if (monthlyAllotment > 0 && leavesTakenByMonth[i] < monthlyAllotment) {
              unusedMonths.push(monthNames[i]);
          }
      }
    }

    return (
        <div className="mb-8">
            <div className="grid gap-6 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Annual Leave</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalLeaves} Days</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Leaves Used (This Year)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{leavesUsed} Days</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Leaves Remaining</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-primary">{remainingLeaves} Days</div>
                    </CardContent>
                </Card>
            </div>
            {unusedMonths.length > 0 && (
                <Card className="mt-6 bg-card/50">
                    <CardHeader>
                        <CardTitle className="text-lg font-headline">Unused Leave History</CardTitle>
                        <p className="text-sm text-muted-foreground pt-1">
                            Your leave balance includes unused leave carried over from the following months of this year.
                        </p>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            {unusedMonths.map(month => (
                                <Badge key={month} variant="outline" className="text-base font-normal">{month}</Badge>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
