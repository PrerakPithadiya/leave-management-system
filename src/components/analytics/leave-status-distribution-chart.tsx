
'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import type { LeaveStatus } from '@/lib/types';

const STATUS_COLORS: Partial<Record<LeaveStatus, string>> = {
  'Approved': 'hsl(var(--chart-2))',
  'Pending Principal Approval': 'hsl(var(--chart-1))',
  'Pending HOD Approval': 'hsl(var(--chart-4))',
  'Rejected by HOD': 'hsl(var(--chart-5))',
  'Rejected by Principal': 'hsl(var(--chart-3))',
  'Withdrawn': 'hsl(var(--muted))',
};

const getStatusColor = (status: string) => {
    return STATUS_COLORS[status as LeaveStatus] || 'hsl(var(--muted))';
}

export function LeaveStatusDistributionChart({ data }: { data: { name: string; value: number }[] }) {
    const chartConfig = data.reduce((acc, item) => {
        acc[item.name] = {
            label: item.name,
            color: getStatusColor(item.name),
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
              <Cell key={`cell-${entry.name}`} fill={getStatusColor(entry.name)} />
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
