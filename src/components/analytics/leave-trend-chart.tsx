
'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ChartConfig, ChartContainer } from '@/components/ui/chart';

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

const CustomTooltipContent = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        const total = data.approved + data.pending + data.rejected;

        const items = [
            { name: 'Approved', value: data.approved, color: 'hsl(var(--chart-2))' },
            { name: 'Pending', value: data.pending, color: 'hsl(var(--chart-1))' },
            { name: 'Rejected', value: data.rejected, color: 'hsl(var(--chart-5))' },
        ];

        return (
            <div className="grid min-w-[12rem] items-start gap-1.5 rounded-lg border border-border/50 bg-background px-4 py-2 text-sm shadow-xl">
                <div className="font-semibold mb-1">{label}</div>
                <div className="grid gap-1.5">
                    {items.map((item) => (
                        <div key={item.name} className="flex w-full flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <div className="shrink-0 rounded-[2px] h-2.5 w-2.5" style={{ backgroundColor: item.color }} />
                                <span className="text-muted-foreground">{item.name}</span>
                            </div>
                            <span className="font-mono font-medium tabular-nums text-foreground">
                                {item.value}
                            </span>
                        </div>
                    ))}
                    <div className="border-t border-border/50 -mx-4 my-1" />
                    <div className="flex w-full flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <span className="font-semibold text-foreground">Total</span>
                        </div>
                        <span className="font-mono font-bold tabular-nums text-foreground">
                            {total}
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    return null;
};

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
                    content={<CustomTooltipContent />}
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
