
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { getFacultyLeaveRequests } from '@/app/actions';
import type { Department, LeaveRequest } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { eachDayOfInterval, format } from 'date-fns';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { LeaveStatusBadge } from '@/components/leave/leave-status-badge';
import type { DayContentProps } from 'react-day-picker';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';


type LeavesByDate = Map<string, LeaveRequest[]>;

function DayLeaveDetails({ leaves, date }: { leaves: LeaveRequest[], date: Date }) {
    return (
        <div className="space-y-2 p-4">
            <h4 className="font-semibold text-lg">Leaves for {format(date, 'MMM d, yyyy')}</h4>
            <hr className="my-2" />
            <div className="space-y-3 max-h-60 overflow-y-auto">
            {leaves.map(request => (
                <div key={request.id} className="flex items-center justify-between text-sm gap-4">
                    <span className="font-medium">{request.name}</span>
                    <LeaveStatusBadge status={request.status} />
                </div>
            ))}
            </div>
        </div>
    );
}

export function LeaveCalendarView({ department }: { department: Department }) {
    const [requests, setRequests] = useState<LeaveRequest[] | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        getFacultyLeaveRequests({ department }).then(data => {
            const parsedRequests = data.map(r => ({
                ...r,
                startDate: new Date(r.startDate),
                endDate: new Date(r.endDate),
            }));
            setRequests(parsedRequests);
            setIsLoading(false);
        });
    }, [department]);

    const leavesByDate = useMemo(() => {
        const byDate: LeavesByDate = new Map();
        if (requests) {
            for (const request of requests) {
                if (request.status.startsWith('Rejected') || request.status === 'Withdrawn') {
                    continue;
                }
                const interval = eachDayOfInterval({ start: request.startDate, end: request.endDate });
                for (const day of interval) {
                    const dateString = format(day, 'yyyy-MM-dd');
                    if (!byDate.has(dateString)) {
                        byDate.set(dateString, []);
                    }
                    byDate.get(dateString)!.push(request);
                }
            }
        }
        return byDate;
    }, [requests]);
    
    function DayWithLeaves(props: DayContentProps) {
        const dateString = format(props.date, 'yyyy-MM-dd');
        const leaves = leavesByDate.get(dateString);
    
        const isOutside = !!props.activeModifiers?.outside;
        const isToday = !!props.activeModifiers?.today && !isOutside;

        if (!leaves || leaves.length === 0) {
            const regularDayClassName = cn(
                buttonVariants({ variant: 'ghost' }),
                'h-16 w-16 p-0 grid place-items-center rounded-full',
                isToday && 'bg-accent text-accent-foreground',
                isOutside ? "text-muted-foreground opacity-40 font-normal" : "font-bold"
            );
            return (
                <div className={regularDayClassName}>
                    {format(props.date, 'd')}
                </div>
            );
        }
    
        const hasApproved = leaves.some(l => l.status === 'Approved');
        const hasPendingPrincipal = leaves.some(l => l.status === 'Pending Principal Approval');
        const hasPendingHOD = leaves.some(l => l.status === 'Pending HOD Approval');

        const statusCount = [hasApproved, hasPendingPrincipal, hasPendingHOD].filter(Boolean).length;
        const isMixed = statusCount > 1;
    
        const dayClassName = cn(
            buttonVariants({ variant: 'ghost' }),
            "h-16 w-16 p-0 relative rounded-full grid place-items-center",
            isToday && "border-2 border-primary",
            isMixed 
                ? "bg-gradient-to-br from-yellow-100 via-blue-100 to-green-100 text-slate-900 hover:text-slate-900"
                : hasPendingPrincipal 
                ? "bg-blue-100 text-blue-900 hover:bg-blue-100/80 hover:text-blue-900"
                : hasPendingHOD 
                ? "bg-yellow-100 text-yellow-900 hover:bg-yellow-100/80 hover:text-yellow-900"
                : hasApproved 
                ? "bg-green-100 text-green-900 hover:bg-green-100/80 hover:text-green-900"
                : "",
            isOutside ? "opacity-40 font-normal" : "font-bold"
        );
    
        return (
            <Tooltip delayDuration={100}>
                <TooltipTrigger asChild>
                    <div className={dayClassName}>
                        {format(props.date, 'd')}
                    </div>
                </TooltipTrigger>
                <TooltipContent className="w-auto min-w-[20rem] p-0" side="top" align="center">
                    <DayLeaveDetails leaves={leaves} date={props.date} />
                </TooltipContent>
            </Tooltip>
        );
    }

    if (isLoading) {
        return <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>;
    }
    
    const activeRequests = requests?.filter(r => !r.status.startsWith('Rejected') && r.status !== 'Withdrawn') || [];

    if (activeRequests.length === 0) {
        return (
            <div className="text-center py-16 border-2 border-dashed rounded-lg bg-card">
              <h3 className="text-xl font-semibold">No Leave Data</h3>
              <p className="text-muted-foreground mt-2">There are no approved or pending leaves to display on the calendar.</p>
            </div>
        );
    }

    return (
        <div className="rounded-md border bg-card">
             <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 p-4 border-b text-sm">
                <p className='font-semibold'>Legend:</p>
                <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-full bg-green-100" /> Approved</div>
                <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-full bg-yellow-100" /> Pending HOD</div>
                <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-full bg-blue-100" /> Pending Principal</div>
                <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-full bg-gradient-to-br from-yellow-100 via-blue-100 to-green-100" /> Multiple Statuses</div>
            </div>
            <TooltipProvider>
                <div className="p-4 flex justify-center">
                    <Calendar
                        fixedWeeks
                        mode="single"
                        components={{ Day: DayWithLeaves }}
                        className="p-0"
                        classNames={{
                            head_cell: 'w-16 rounded-md font-normal text-[0.8rem]',
                            cell: 'h-16 w-16 text-center text-base p-0 relative',
                            day: cn(
                                buttonVariants({ variant: 'ghost' }),
                                'h-16 w-16 p-0 font-bold grid place-items-center rounded-full'
                            ),
                            day_today: 'bg-accent text-accent-foreground',
                            day_outside: "text-muted-foreground opacity-40 font-normal",
                        }}
                    />
                </div>
            </TooltipProvider>
        </div>
    );
}
