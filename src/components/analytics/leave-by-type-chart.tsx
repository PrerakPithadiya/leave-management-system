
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
      <ResponsiveContainer width="100%" height={250}>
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
          <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="40%" outerRadius={80}>
            {data.map((entry) => (
              <Cell key={`cell-${entry.name}`} fill={getLeaveTypeColor(entry.name)} />
            ))}
          </Pie>
          <Legend
            layout="vertical"
            verticalAlign="bottom"
            align="center"
            wrapperStyle={{ paddingTop: '10px' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
