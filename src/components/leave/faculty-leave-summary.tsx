
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Faculty, LeaveRequest } from '@/lib/types';
import { getMonth, getYear } from 'date-fns';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';

const monthNames = [
  "January", "February", "March", "April", "May", "June", 
  "July", "August", "September", "October", "November", "December"
];

export function FacultyLeaveSummary({ 
    faculty, 
    requests,
    onNewRequest 
}: { 
    faculty: Omit<Faculty, 'password'>; 
    requests: LeaveRequest[];
    onNewRequest: (monthIndex: number) => void;
}) {
    const { totalLeaves, leavesUsed } = faculty;
    const remainingLeaves = totalLeaves - leavesUsed;

    const currentYear = new Date().getFullYear();

    const leavesTakenByMonth = new Array(12).fill(0);
    
    // Aggregate leave taken by month for the current year, excluding rejected or withdrawn
    requests
        .filter(r => 
            getYear(new Date(r.startDate)) === currentYear &&
            r.status !== 'Rejected by HOD' && 
            r.status !== 'Rejected by Principal' && 
            r.status !== 'Withdrawn'
        )
        .forEach(r => {
            const month = getMonth(new Date(r.startDate));
            if (month >= 0 && month < 12) {
                leavesTakenByMonth[month] += r.duration;
            }
        });

    const unusedMonths: { name: string; index: number }[] = [];
    
    // Show all months of the current year where no leave has been taken.
    if (getYear(new Date()) === currentYear) {
      for (let i = 0; i < 12; i++) {
          if (leavesTakenByMonth[i] === 0) {
              unusedMonths.push({ name: monthNames[i], index: i });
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
                        <CardTitle className="text-lg font-headline">Unused Leave Months</CardTitle>
                        <p className="text-sm text-muted-foreground pt-1">
                            Your leave balance includes unused leave from previous months. Below are the months in the current year where you haven&apos;t taken leave. Click a month to apply leave for that period.
                        </p>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            {unusedMonths.map(month => (
                                <div key={month.name} className="relative group rounded-md overflow-hidden">
                                    <Badge variant="outline" className="text-base font-normal px-4 py-2 transition-all group-hover:brightness-50">
                                        {month.name}
                                    </Badge>
                                    <Button 
                                        onClick={() => onNewRequest(month.index)} 
                                        variant="ghost" 
                                        className="absolute inset-0 w-full h-full opacity-0 group-hover:opacity-100 flex items-center justify-center text-primary-foreground text-sm font-semibold bg-primary/80"
                                    >
                                        <PlusCircle className="mr-1 h-4 w-4" />
                                        New
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
