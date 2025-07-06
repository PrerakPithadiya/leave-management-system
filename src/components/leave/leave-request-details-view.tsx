
'use client';

import type { LeaveRequest } from '@/lib/types';
import { format } from 'date-fns';
import {
  Calendar,
  User,
  Tag,
  MessageSquare,
  Building,
  CheckCircle,
  XCircle,
  Loader2,
  Sparkles,
  Clipboard,
  Trash2,
  Hourglass,
  Wand2,
} from 'lucide-react';
import { LeaveStatusBadge } from '@/components/leave/leave-status-badge';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { getSummary, deleteRequest, getSuggestedRemark } from '@/app/actions';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface LeaveRequestDetailsViewProps {
  request: LeaveRequest;
  role: 'faculty' | 'hod' | 'principal';
  onAction?: (action: 'approve' | 'reject', remarks?: string) => Promise<void>;
  onDelete?: () => void;
  onClose?: () => void;
}

function AISummary({ request }: { request: LeaveRequest }) {
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    async function fetchSummary() {
      setIsLoading(true);
      try {
        const result = await getSummary({
            facultyId: request.facultyId,
            name: request.name,
            leaveType: request.leaveType,
            fromDate: format(request.startDate, 'yyyy-MM-dd'),
            toDate: format(request.endDate, 'yyyy-MM-dd'),
            duration: request.duration,
            reason: request.reason,
            status: request.status,
            hodRemark: request.hodRemarks || '',
            principalRemark: request.principalRemarks || '',
        });
        if (result.summary) {
            setSummary(result.summary);
        } else {
            setSummary('Could not generate summary.');
        }
      } catch (error) {
        setSummary('Failed to load AI summary. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    }
    fetchSummary();
  }, [request]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(summary);
    toast({ title: 'Success', description: 'Summary copied to clipboard.' });
  }

  return (
    <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
      <h3 className="flex items-center gap-2 text-md font-semibold text-primary mb-2 font-headline">
        <Sparkles className="w-5 h-5" />
        AI-Generated Summary
      </h3>
      {isLoading ? (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Generating summary...</span>
        </div>
      ) : (
        <div className="relative">
          <p className="text-sm text-primary/80 pr-8">{summary}</p>
          <Button variant="ghost" size="icon" className="absolute top-0 right-0 h-7 w-7" onClick={copyToClipboard}>
            <Clipboard className="w-4 h-4"/>
          </Button>
        </div>
      )}
    </div>
  );
}

function RemarksSection({
  role,
  request,
  onAction,
}: {
  role: 'hod' | 'principal';
  request: LeaveRequest;
  onAction: (action: 'approve' | 'reject', remarks?: string) => Promise<void>;
}) {
  const [remarks, setRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState<'approve' | 'reject' | null>(null);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const { toast } = useToast();
  
  const canAct =
    (role === 'hod' && request.status === 'Pending HOD Approval') ||
    (role === 'principal' && request.status === 'Pending Principal Approval');

  if (!canAct) return null;

  const handleAction = async (action: 'approve' | 'reject') => {
    setIsSubmitting(action);
    await onAction(action, remarks);
    setIsSubmitting(null);
  };

  const handleSuggestRemark = async (suggestionType: 'approval' | 'rejection') => {
    setIsSuggesting(true);
    try {
      const result = await getSuggestedRemark({
        name: request.name,
        department: request.department,
        leaveType: request.leaveType,
        fromDate: format(request.startDate, 'yyyy-MM-dd'),
        toDate: format(request.endDate, 'yyyy-MM-dd'),
        duration: request.duration,
        reason: request.reason,
        role: role,
        suggestionType: suggestionType,
      });
      if (result.remark) {
        setRemarks(result.remark);
        toast({ title: 'Remark Suggested', description: 'The suggested remark has been added to the text area.' });
      } else {
        toast({ variant: 'destructive', title: 'Suggestion Failed', description: 'Could not generate a remark.' });
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Suggestion Failed', description: 'An error occurred while suggesting a remark.' });
    } finally {
      setIsSuggesting(false);
    }
  };

  return (
    <div className="mt-6">
      <Separator />
      <div className="py-4 space-y-2">
        <div className="flex justify-between items-center">
          <Label htmlFor="remarks" className="font-semibold">Your Remarks (Optional)</Label>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" disabled={isSuggesting}>
                {isSuggesting ? <Loader2 className="animate-spin" /> : <Wand2 />}
                Suggest Remark
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleSuggestRemark('approval')}>
                    For Approval
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleSuggestRemark('rejection')}>
                    For Rejection
                </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <Textarea
          id="remarks"
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          placeholder={`Add your remarks here as ${role === 'hod' ? 'HOD' : 'Principal'}...`}
          className="mt-2"
        />
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="destructive" onClick={() => handleAction('reject')} disabled={!!isSubmitting || isSuggesting}>
            {isSubmitting === 'reject' ? <Loader2 className="animate-spin" /> : <XCircle />}
            Reject
          </Button>
          <Button onClick={() => handleAction('approve')} disabled={!!isSubmitting || isSuggesting}>
            {isSubmitting === 'approve' ? <Loader2 className="animate-spin" /> : <CheckCircle />}
            Approve
          </Button>
        </div>
      </div>
    </div>
  );
}

export function LeaveRequestDetailsView({ request, role, onAction, onDelete, onClose }: LeaveRequestDetailsViewProps) {
  const [formattedDateRange, setFormattedDateRange] = useState('');
  const [formattedAppliedOn, setFormattedAppliedOn] = useState('');
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setFormattedDateRange(
      `${format(request.startDate, 'EEE, MMM d, yyyy')} to ${format(
        request.endDate,
        'EEE, MMM d, yyyy'
      )}`
    );
    setFormattedAppliedOn(format(request.createdAt, 'EEE, MMM d, yyyy @ h:mm a'));
  }, [request.startDate, request.endDate, request.createdAt]);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteRequest(request.id);
      toast({
        title: 'Request Deleted',
        description: 'Your leave request has been successfully deleted.',
      });
      onDelete?.();
      onClose?.();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Deletion Failed',
        description: 'There was an error deleting your request. Please try again.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const durationText = (() => {
    if (request.duration === 0.5) {
      if (request.leaveSession === 'firstHalf') return 'Half Day (AM)';
      if (request.leaveSession === 'secondHalf') return 'Half Day (PM)';
      return 'Half Day';
    }
    return `${request.duration} day${request.duration > 1 ? 's' : ''}`;
  })();

  return (
    <div className="space-y-6 max-h-[80vh] overflow-y-auto p-1 pr-4">
      <AISummary request={request} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-sm">
        <DetailItem icon={<User />} label="Faculty Name" value={request.name} />
        <DetailItem icon={<Building />} label="Department" value={request.department} />
        <DetailItem icon={<Tag />} label="Leave Type" value={request.leaveType} />
        <DetailItem
          icon={<Calendar />}
          label="Leave Dates"
          value={formattedDateRange || '...'}
        />
        <DetailItem
          icon={<Hourglass />}
          label="Duration"
          value={durationText}
        />
      </div>

      <DetailItem icon={<MessageSquare />} label="Reason for Leave" value={request.reason} isBlock />

      {request.hodRemarks && (
        <DetailItem icon={<User />} label="HOD Remarks" value={request.hodRemarks} isBlock />
      )}

      {request.principalRemarks && (
        <DetailItem icon={<User />} label="Principal Remarks" value={request.principalRemarks} isBlock />
      )}

      <div className="flex justify-between items-center text-sm">
        <DetailItem
          icon={<Calendar />}
          label="Applied On"
          value={formattedAppliedOn || '...'}
        />
        <LeaveStatusBadge status={request.status} />
      </div>

      {role === 'faculty' && (
        <div className="mt-6">
          <Separator />
          <div className="py-4">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Request
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete your leave request.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} disabled={isDeleting}>
                    {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Continue
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      )}

      {role !== 'faculty' && onAction && (
        <RemarksSection role={role} request={request} onAction={onAction} />
      )}
    </div>
  );
}

function DetailItem({
  icon,
  label,
  value,
  isBlock = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  isBlock?: boolean;
}) {
  return (
    <div className={cn('flex gap-3', isBlock && 'flex-col gap-1 col-span-full')}>
      <div className="flex items-center gap-2 text-muted-foreground">
        {icon}
        <span className="font-medium">{label}</span>
      </div>
      <p className={cn('text-foreground', isBlock && 'pl-8 text-foreground/80')}>{value}</p>
    </div>
  );
}
