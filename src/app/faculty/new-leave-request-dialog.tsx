'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { LeaveRequestForm } from '@/components/leave/leave-request-form';
import { PlusCircle } from 'lucide-react';
import type { Department } from '@/lib/types';

export function NewLeaveRequestDialog({ department }: { department?: Department }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button disabled={!department}>
          <PlusCircle className="mr-2 h-4 w-4" />
          New Leave Request
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-headline">New Leave Request</DialogTitle>
        </DialogHeader>
        {department && (
            <LeaveRequestForm
                department={department}
                onFinished={() => setIsOpen(false)}
            />
        )}
      </DialogContent>
    </Dialog>
  );
}
