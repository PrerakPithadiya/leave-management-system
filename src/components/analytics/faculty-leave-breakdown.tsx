
'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';

type FacultyBalanceData = {
  name: string;
  leavesUsed: number;
  totalLeaves: number;
  remainingLeaves: number;
};

export function FacultyLeaveBreakdown({ data }: { data: FacultyBalanceData[] }) {
  return (
    <div className="flex-grow flex flex-col min-h-0">
        <h4 className="text-sm font-medium text-foreground mb-2 px-1">Faculty Breakdown</h4>
        <ScrollArea className="flex-grow">
            <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead className="font-semibold">Faculty</TableHead>
                    <TableHead className="text-center font-semibold">Balance</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.map((faculty) => (
                    <TableRow key={faculty.name}>
                        <TableCell className="font-medium py-2">{faculty.name}</TableCell>
                        <TableCell className="py-2">
                            <div className='flex items-center justify-end gap-2'>
                                <span className='text-muted-foreground text-xs w-16 text-right'>{`${faculty.remainingLeaves}/${faculty.totalLeaves} left`}</span>
                                <Progress value={(faculty.leavesUsed / faculty.totalLeaves) * 100} className="w-24 h-2" />
                            </div>
                        </TableCell>
                    </TableRow>
                    ))}
                </TableBody>
            </Table>
        </ScrollArea>
    </div>
  );
}
