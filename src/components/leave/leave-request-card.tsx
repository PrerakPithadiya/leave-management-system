'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import type { LeaveRequest } from '@/lib/types';
import { LeaveStatusBadge } from '@/components/leave/leave-status-badge';
import { format, formatDistanceToNow } from 'date-fns';
import { Calendar, Tag, ArrowRight } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { LeaveRequestDetailsView } from '@/components/leave/leave-request-details-view';
import { useState, useEffect } from 'react';

interface LeaveRequestCardProps {
  request: LeaveRequest;
  role: 'faculty' | 'hod' | 'principal';
  onAction?: (requestId: string, action: 'approve' | 'reject', remarks?: string) => Promise<void>;
  onDelete?: () => void;
}

export function LeaveRequestCard({ request, role, onAction, onDelete }: LeaveRequestCardProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [timeAgo, setTimeAgo] = useState('');
  const [formattedDateRange, setFormattedDateRange] = useState('');

  useEffect(() => {
    setTimeAgo(formatDistanceToNow(request.createdAt, { addSuffix: true }));
    setFormattedDateRange(
      `${format(request.startDate, 'MMM d, yyyy')} - ${format(
        request.endDate,
        'MMM d, yyyy'
      )}`
    );
  }, [request.createdAt, request.startDate, request.endDate]);

  const handleAction = async (action: 'approve' | 'reject', remarks?: string) => {
    if (onAction) {
      await onAction(request.id, action, remarks);
    }
    setIsDialogOpen(false);
  };
  
  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="font-headline text-lg">{request.name}</CardTitle>
              <CardDescription>{request.department} Department</CardDescription>
            </div>
            <LeaveStatusBadge status={request.status} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <InfoItem icon={<Tag />} label="Leave Type" value={request.leaveType} />
            <InfoItem
              icon={<Calendar />}
              label="Dates"
              value={formattedDateRange || '...'}
            />
          </div>
          <Separator className="my-4" />
          <div className="text-sm text-muted-foreground">
            <p className="truncate">
              <span className="font-medium text-foreground">Reason:</span> {request.reason}
            </p>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between items-center">
          <p className="text-xs text-muted-foreground">
            {timeAgo ? `Applied ${timeAgo}` : '...'}
          </p>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              View Details <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </DialogTrigger>
        </CardFooter>
      </Card>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline">Leave Request Details</DialogTitle>
        </DialogHeader>
        <LeaveRequestDetailsView
          request={request}
          role={role}
          onAction={onAction ? handleAction : undefined}
          onDelete={onDelete}
          onClose={() => setIsDialogOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function InfoItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="text-muted-foreground">{icon}</div>
      <div>
        <p className="text-muted-foreground text-xs">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  );
}
