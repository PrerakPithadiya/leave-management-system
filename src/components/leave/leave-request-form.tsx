
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Loader2, Info } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { addRequest } from '@/app/actions';
import { useState } from 'react';
import { leaveTypes, type Faculty } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import type { DateRange } from 'react-day-picker';

const formSchema = z.object({
  leaveType: z.enum(leaveTypes as [string, ...string[]], {
    required_error: 'You need to select a leave type.',
  }),
  dateRange: z.object({
    from: z.date({ required_error: 'A start date is required.' }),
    to: z.date({ required_error: 'An end date is required.' }),
  }).refine(data => data.to >= data.from, {
    message: 'End date must be after or same as start date.',
    path: ['from'],
  }),
  reason: z.string().min(10, { message: 'Reason must be at least 10 characters.' }).max(500),
});

export type LeaveRequestFormValues = z.infer<typeof formSchema>;

function LeaveBalanceIndicator({ faculty }: { faculty: Omit<Faculty, 'password'> }) {
    const remainingLeaves = faculty.totalLeaves - faculty.leavesUsed;

    return (
        <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Your Leave Balance</AlertTitle>
            <AlertDescription>
                <p>You have <strong>{remainingLeaves} / {faculty.totalLeaves}</strong> leaves remaining for the year. Unused leave from previous months is carried over and included in this balance.</p>
            </AlertDescription>
        </Alert>
    )
}

export function LeaveRequestForm({ faculty, onFinished, defaultMonth }: { faculty: Omit<Faculty, 'password'>; onFinished: () => void; defaultMonth?: number; }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<LeaveRequestFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      reason: '',
    },
  });

  async function onSubmit(values: LeaveRequestFormValues) {
    setIsSubmitting(true);
    try {
      if (!values.dateRange.from || !values.dateRange.to) {
          throw new Error('Please select a valid date range.');
      }
      await addRequest({
        facultyId: faculty.id,
        leaveType: values.leaveType,
        startDate: values.dateRange.from.toISOString(),
        endDate: values.dateRange.to.toISOString(),
        reason: values.reason,
        leaveSession: 'fullDay',
      });
      toast({
        title: 'Request Submitted',
        description: 'Your leave request has been sent for approval.',
      });
      onFinished();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Submission Failed',
        description: error.message || 'There was an error submitting your request. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <LeaveBalanceIndicator faculty={faculty} />

        <FormField
            control={form.control}
            name="leaveType"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Leave Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Select a type of leave" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                    {leaveTypes.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                    </SelectContent>
                </Select>
                <FormMessage />
                </FormItem>
            )}
        />
        
        <FormField
          control={form.control}
          name="dateRange"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Dates</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={'outline'}
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !field.value?.from && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {field.value?.from ? (
                        (field.value.to && field.value.from.getTime() !== field.value.to.getTime()) ? (
                          <>
                            {format(field.value.from, 'LLL dd, y')} -{' '}
                            {format(field.value.to, 'LLL dd, y')}
                          </>
                        ) : (
                          format(field.value.from, 'LLL dd, y')
                        )
                      ) : (
                        <span>Pick a date range</span>
                      )}
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="range"
                    selected={field.value}
                    onSelect={field.onChange as (range: DateRange | undefined) => void}
                    numberOfMonths={2}
                    disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                    defaultMonth={defaultMonth !== undefined ? new Date(new Date().getFullYear(), defaultMonth) : undefined}
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="reason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reason</FormLabel>
              <FormControl>
                <Textarea placeholder="Please provide a reason for your leave..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Submit Request
        </Button>
      </form>
    </Form>
  );
}
