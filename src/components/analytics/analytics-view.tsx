
'use client';

import { useEffect, useState } from 'react';
import { getLeaveAnalyticsByType, getLeaveAnalyticsByMonth, getFacultyLeaveBalanceSummary } from '@/app/actions';
import type { Department } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { LeaveByTypeChart } from './leave-by-type-chart';
import { LeaveTrendChart } from './leave-trend-chart';
import { LeaveBalanceChart } from './leave-balance-chart';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

type LeaveByTypeData = { name: string; value: number }[];
type LeaveByMonthData = { month: string; count: number }[];
type LeaveBalanceData = { name: string; value: number; fill: string }[];

export function AnalyticsView({ department }: { department: Department }) {
  const [leaveByType, setLeaveByType] = useState<LeaveByTypeData | null>(null);
  const [leaveByMonth, setLeaveByMonth] = useState<LeaveByMonthData | null>(null);
  const [leaveBalance, setLeaveBalance] = useState<LeaveBalanceData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      const [byTypeData, byMonthData, balanceData] = await Promise.all([
        getLeaveAnalyticsByType(department),
        getLeaveAnalyticsByMonth(department),
        getFacultyLeaveBalanceSummary(department),
      ]);
      setLeaveByType(byTypeData);
      setLeaveByMonth(byMonthData);
      setLeaveBalance(balanceData);
      setIsLoading(false);
    }
    fetchData();
  }, [department]);

  if (isLoading) {
    return <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>;
  }
  
  const totalRequests = leaveByMonth?.reduce((sum, item) => sum + item.count, 0) || 0;
  if (totalRequests === 0) {
      return (
        <div className="text-center py-16 border-2 border-dashed rounded-lg bg-card">
            <h3 className="text-xl font-semibold">No Leave Data Found</h3>
            <p className="text-muted-foreground mt-2">There is no leave request data for this department to generate analytics.</p>
        </div>
      );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-1">
            <CardHeader>
                <CardTitle>Leaves by Type</CardTitle>
                <CardDescription>Distribution of different leave types requested.</CardDescription>
            </CardHeader>
            <CardContent>
                {leaveByType && <LeaveByTypeChart data={leaveByType} />}
            </CardContent>
        </Card>
        <Card className="lg:col-span-2">
            <CardHeader>
                <CardTitle>Leave Requests Over Time</CardTitle>
                <CardDescription>Number of leave requests over the last 12 months.</CardDescription>
            </CardHeader>
            <CardContent>
                {leaveByMonth && <LeaveTrendChart data={leaveByMonth} />}
            </CardContent>
        </Card>
        <Card className="lg:col-span-3">
            <CardHeader>
                <CardTitle>Department Leave Balance</CardTitle>
                <CardDescription>A summary of total used vs. remaining leaves in the department.</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
                {leaveBalance && <LeaveBalanceChart data={leaveBalance} />}
            </CardContent>
        </Card>
    </div>
  );
}
