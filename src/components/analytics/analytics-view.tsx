
'use client';

import { useEffect, useState } from 'react';
import { 
    getLeaveAnalyticsByType, 
    getLeaveAnalyticsByMonth, 
    getFacultyLeaveBalanceSummary,
    getLeaveAnalyticsByStatus,
    getFacultyLeaveBalances
} from '@/app/actions';
import type { Department } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { LeaveByTypeChart } from './leave-by-type-chart';
import { LeaveTrendChart } from './leave-trend-chart';
import { LeaveBalanceChart } from './leave-balance-chart';
import { LeaveStatusDistributionChart } from './leave-status-distribution-chart';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FacultyLeaveBreakdown } from './faculty-leave-breakdown';
import { Separator } from '@/components/ui/separator';

type LeaveByTypeData = { name: string; value: number }[];
type LeaveByMonthData = { month: string; approved: number; pending: number; rejected: number }[];
type LeaveBalanceData = { name: string; value: number; fill: string }[];
type LeaveByStatusData = { name: string; value: number }[];
type FacultyBalanceData = { name: string; leavesUsed: number; totalLeaves: number; remainingLeaves: number }[];


export function AnalyticsView({ department }: { department: Department }) {
  const [leaveByType, setLeaveByType] = useState<LeaveByTypeData | null>(null);
  const [leaveByMonth, setLeaveByMonth] = useState<LeaveByMonthData | null>(null);
  const [leaveBalance, setLeaveBalance] = useState<LeaveBalanceData | null>(null);
  const [leaveByStatus, setLeaveByStatus] = useState<LeaveByStatusData | null>(null);
  const [facultyBalances, setFacultyBalances] = useState<FacultyBalanceData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      const [byTypeData, byMonthData, balanceData, byStatusData, facultyBalancesData] = await Promise.all([
        getLeaveAnalyticsByType(department),
        getLeaveAnalyticsByMonth(department),
        getFacultyLeaveBalanceSummary(department),
        getLeaveAnalyticsByStatus(department),
        getFacultyLeaveBalances(department)
      ]);
      setLeaveByType(byTypeData);
      setLeaveByMonth(byMonthData);
      setLeaveBalance(balanceData);
      setLeaveByStatus(byStatusData);
      setFacultyBalances(facultyBalancesData);
      setIsLoading(false);
    }
    fetchData();
  }, [department]);

  if (isLoading) {
    return <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>;
  }
  
  const totalRequests = leaveByMonth?.reduce((sum, item) => sum + item.approved + item.pending + item.rejected, 0) || 0;
  if (totalRequests === 0) {
      return (
        <div className="text-center py-16 border-2 border-dashed rounded-lg bg-card">
            <h3 className="text-xl font-semibold">No Leave Data Found</h3>
            <p className="text-muted-foreground mt-2">There is no leave request data for this department to generate analytics.</p>
        </div>
      );
  }

  return (
    <div className="grid gap-6">
        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
            <Card className="flex flex-col">
                <CardHeader>
                    <CardTitle>Leaves by Type</CardTitle>
                    <CardDescription>Distribution of different leave types requested.</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                    {leaveByType && <LeaveByTypeChart data={leaveByType} />}
                </CardContent>
            </Card>
            <Card className="flex flex-col">
                <CardHeader>
                    <CardTitle>Leaves by Status</CardTitle>
                    <CardDescription>Distribution of current leave statuses.</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                    {leaveByStatus && <LeaveStatusDistributionChart data={leaveByStatus} />}
                </CardContent>
            </Card>
            <Card className="flex flex-col">
                <CardHeader>
                    <CardTitle>Department Leave Balance</CardTitle>
                    <CardDescription>Summary of used vs. remaining leaves.</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow flex flex-col">
                    {leaveBalance && <LeaveBalanceChart data={leaveBalance} />}
                    <Separator className="my-4" />
                    {facultyBalances && <FacultyLeaveBreakdown data={facultyBalances} />}
                </CardContent>
            </Card>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Monthly Leave Trends</CardTitle>
                <CardDescription>Leave requests for the current year, broken down by status.</CardDescription>
            </CardHeader>
            <CardContent>
                {leaveByMonth && <LeaveTrendChart data={leaveByMonth} />}
            </CardContent>
        </Card>
    </div>
  );
}
