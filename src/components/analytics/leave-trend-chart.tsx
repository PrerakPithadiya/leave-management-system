
'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

const chartConfig = {
    approved: {
        label: 'Approved',
        color: 'hsl(var(--chart-2))',
    },
    pending: {
        label: 'Pending',
        color: 'hsl(var(--chart-1))',
    },
    rejected: {
        label: 'Rejected',
        color: 'hsl(var(--chart-5))',
    },
} satisfies ChartConfig;

export function LeaveTrendChart({ data }: { data: { month: string; approved: number; pending: number; rejected: number }[] }) {
  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
        <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data} margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    fontSize={12}
                    interval={0}
                />
                <YAxis allowDecimals={false} domain={[0, 20]} />
                <Tooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dot" />}
                />
                <Legend />
                <Bar dataKey="approved" stackId="a" fill="var(--color-approved)" />
                <Bar dataKey="pending" stackId="a" fill="var(--color-pending)" />
                <Bar dataKey="rejected" stackId="a" fill="var(--color-rejected)" radius={[4, 4, 0, 0]} />
            </BarChart>
        </ResponsiveContainer>
    </ChartContainer>
  );
}
