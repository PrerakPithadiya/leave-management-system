
'use client';

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import type { LeaveType } from '@/lib/types';

const LEAVE_TYPE_COLORS: Record<LeaveType, string> = {
  'Sick Leave': '#28a745',
  'Casual Leave': '#007bff',
  'Earned Leave': '#6f42c1',
  'Maternity Leave': '#fd7e14',
  'Paternity Leave': '#20c997',
  'Duty Leave': '#dc3545',
  'Compensatory Off': '#ffc107',
  'Leave Without Pay': '#6c757d',
};

const getLeaveTypeColor = (leaveType: string) => {
    return LEAVE_TYPE_COLORS[leaveType as LeaveType] || 'hsl(var(--muted))';
}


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
          <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
            {data.map((entry) => (
              <Cell key={`cell-${entry.name}`} fill={getLeaveTypeColor(entry.name)} />
            ))}
          </Pie>
          <Legend
            layout="vertical"
            align="right"
            verticalAlign="middle"
            wrapperStyle={{ right: 0, top: '10%' }}
            />
        </PieChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
