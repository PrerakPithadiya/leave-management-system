
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { LeaveRequestForm } from '@/components/leave/leave-request-form';
import type { Faculty } from '@/lib/types';

export function NewLeaveRequestDialog({ 
  faculty, 
  onLeaveRequestCreated,
  isOpen,
  onOpenChange,
  defaultMonth,
}: { 
  faculty: Omit<Faculty, 'password'>; 
  onLeaveRequestCreated: () => void;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  defaultMonth?: number;
}) {

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-headline">New Leave Request</DialogTitle>
        </DialogHeader>
        <LeaveRequestForm
            faculty={faculty}
            onFinished={onLeaveRequestCreated}
            defaultMonth={defaultMonth}
        />
      </DialogContent>
    </Dialog>
  );
}
