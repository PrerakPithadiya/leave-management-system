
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
import type { Faculty } from '@/lib/types';

export function NewLeaveRequestDialog({ faculty, onLeaveRequestCreated }: { faculty: Omit<Faculty, 'password'>; onLeaveRequestCreated: () => void; }) {
  const [isOpen, setIsOpen] = useState(false);

  const handleFinish = () => {
    setIsOpen(false);
    onLeaveRequestCreated();
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          New Leave Request
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-headline">New Leave Request</DialogTitle>
        </DialogHeader>
        <LeaveRequestForm
            faculty={faculty}
            onFinished={handleFinish}
        />
      </DialogContent>
    </Dialog>
  );
}
