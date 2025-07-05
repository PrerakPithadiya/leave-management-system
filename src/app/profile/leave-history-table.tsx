
'use client';

import { useEffect, useState } from 'react';
import { getFacultyLeaveRequests } from '@/app/actions';
import type { LeaveRequest } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, History } from 'lucide-react';
import { format } from 'date-fns';
import { LeaveStatusBadge } from '@/components/leave/leave-status-badge';

export function LeaveHistoryTable({ facultyId }: { facultyId: string }) {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    getFacultyLeaveRequests({ facultyId })
      .then(data => {
        const parsedData = data.map(r => ({
          ...r,
          startDate: new Date(r.startDate),
          endDate: new Date(r.endDate),
          createdAt: new Date(r.createdAt),
        }));
        setRequests(parsedData);
      })
      .finally(() => setIsLoading(false));
  }, [facultyId]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
            <History className="w-6 h-6 text-primary" />
            <div>
                <CardTitle>Leave History</CardTitle>
                <CardDescription>A complete record of all your past leave requests.</CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="max-h-96">
          {isLoading ? (
            <div className="flex justify-center items-center h-full">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : requests.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-muted-foreground">You have no leave history.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Dates</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Applied On</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map(request => (
                  <TableRow key={request.id}>
                    <TableCell className="font-medium">
                      {format(request.startDate, 'MMM d')} - {format(request.endDate, 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell>{request.leaveType}</TableCell>
                    <TableCell>{request.duration} day(s)</TableCell>
                    <TableCell><LeaveStatusBadge status={request.status} /></TableCell>
                    <TableCell>{format(request.createdAt, 'MMM d, yyyy')}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
