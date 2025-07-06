
'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { LeaveStatusBadge } from '@/components/leave/leave-status-badge';
import type { LeaveRequest } from '@/lib/types';
import { LeaveRequestDetailsView } from '@/components/leave/leave-request-details-view';
import { useState } from 'react';

// A local component to manage the state of each row's dialog
function LeaveRequestTableRow({
  request,
  role,
  onAction,
  onDelete,
}: {
  request: LeaveRequest;
  role: 'faculty' | 'hod' | 'principal';
  onAction?: (requestId: string, action: 'approve' | 'reject', remarks?: string) => Promise<void>;
  onDelete?: () => void;
}) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Wrapper for onAction to close dialog after the action is complete
  const handleAction = async (action: 'approve' | 'reject', remarks?: string) => {
    if (onAction) {
      await onAction(request.id, action, remarks);
      setIsDialogOpen(false); // Close dialog
    }
  };
  
  // Wrapper for onDelete to close dialog
  const handleDelete = () => {
    if (onDelete) {
        onDelete();
        setIsDialogOpen(false);
    }
  }
  
  const durationText = (() => {
    if (request.duration === 0.5) {
      if (request.leaveSession === 'firstHalf') return 'Half Day (AM)';
      if (request.leaveSession === 'secondHalf') return 'Half Day (PM)';
      return 'Half Day';
    }
    return `${request.duration} day${request.duration > 1 ? 's' : ''}`;
  })();

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <TableRow data-testid={`request-row-${request.id}`}>
        {role !== 'faculty' && <TableCell className="font-medium">{request.name}</TableCell>}
        <TableCell>{request.leaveType}</TableCell>
        <TableCell>
          {format(request.startDate, 'MMM d')} - {format(request.endDate, 'MMM d, yyyy')}
        </TableCell>
        <TableCell className="text-center">{durationText}</TableCell>
        <TableCell>
          <LeaveStatusBadge status={request.status} />
        </TableCell>
        <TableCell className="text-right">
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              View Details
            </Button>
          </DialogTrigger>
        </TableCell>
      </TableRow>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline">Leave Request Details</DialogTitle>
        </DialogHeader>
        <LeaveRequestDetailsView
          request={request}
          role={role}
          onAction={onAction ? handleAction : undefined}
          onDelete={onDelete ? handleDelete : undefined}
          onClose={() => setIsDialogOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}


interface LeaveRequestTableProps {
  requests: LeaveRequest[];
  role: 'faculty' | 'hod' | 'principal';
  onAction?: (requestId: string, action: 'approve' | 'reject', remarks?: string) => Promise<void>;
  onDelete?: () => void;
}

export function LeaveRequestTable({ requests, role, onAction, onDelete }: LeaveRequestTableProps) {
  if (requests.length === 0) {
    return (
      <div className="text-center py-16 border-2 border-dashed rounded-lg bg-card">
        <h3 className="text-xl font-semibold">No Leave Requests Found</h3>
        <p className="text-muted-foreground mt-2">There are no leave requests to display here.</p>
      </div>
    );
  }

  const parsedRequests = requests.map((r) => ({
    ...r,
    startDate: new Date(r.startDate),
    endDate: new Date(r.endDate),
    createdAt: new Date(r.createdAt),
  }));

  return (
    <div className="rounded-md border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            {role !== 'faculty' && <TableHead>Faculty Name</TableHead>}
            <TableHead>Leave Type</TableHead>
            <TableHead>Dates</TableHead>
            <TableHead className="text-center">Duration</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {parsedRequests.map((request) => (
            <LeaveRequestTableRow
              key={request.id}
              request={request}
              role={role}
              onAction={onAction}
              onDelete={onDelete}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
