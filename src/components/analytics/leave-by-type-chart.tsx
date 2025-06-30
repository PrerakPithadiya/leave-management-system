
'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import type { LeaveType } from '@/lib/types';

const LEAVE_TYPE_COLORS: Partial<Record<LeaveType, string>> = {
  'Sick Leave': 'hsl(var(--chart-1))',
  'Casual Leave': 'hsl(var(--chart-2))',
  'Earned Leave': 'hsl(var(--chart-3))',
  'Maternity Leave': 'hsl(var(--chart-4))',
  'Paternity Leave': 'hsl(var(--chart-5))',
  'Duty Leave': 'hsl(240, 50%, 65%)',
  'Compensatory Off': 'hsl(300, 50%, 65%)',
  'Leave Without Pay': 'hsl(var(--muted-foreground))',
};

const getLeaveTypeColor = (leaveType: string) => {
    return LEAVE_TYPE_COLORS[leaveType as LeaveType] || 'hsl(var(--ring))';
};


export function LeaveByTypeChart({ data }: { data: { name: string; value: number }[] }) {
    const chartConfig = data.reduce((acc, item) => {
        acc[item.name] = {
            label: item.name,
            color: getLeaveTypeColor(item.name),
        };
        return acc;
    }, {} as ChartConfig);

  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Tooltip 
            content={
              <ChartTooltipContent 
                nameKey="name" 
                hideLabel
                className="min-w-[14rem] p-3"
              />
            } 
          />
           <Legend
            verticalAlign="top"
            content={({ payload }) => (
                <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2 mb-4">
                    {payload?.map((entry, index) => (
                        <li key={`item-${index}`} className="flex items-center gap-2 text-sm">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                            <span>{entry.value}</span>
                        </li>
                    ))}
                </ul>
            )}
          />
          <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={50}>
            {data.map((entry) => (
              <Cell key={`cell-${entry.name}`} fill={getLeaveTypeColor(entry.name)} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
