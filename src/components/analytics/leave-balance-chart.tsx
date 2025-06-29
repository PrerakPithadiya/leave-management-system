
'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

const chartConfig = {
    value: {
        label: 'Leaves',
    },
    Remaining: {
        label: 'Remaining',
        color: 'hsl(var(--chart-2))',
    },
    Used: {
        label: 'Used',
        color: 'hsl(var(--chart-5))',
    },
} satisfies ChartConfig;


export function LeaveBalanceChart({ data }: { data: { name: string; value: number; fill: string }[] }) {
    const totalValue = data.reduce((acc, curr) => acc + curr.value, 0);
    const remainingValue = data.find(item => item.name === 'Remaining')?.value || 0;

  return (
    <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-[160px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip
            cursor={false}
            content={<ChartTooltipContent hideLabel nameKey="name" />}
          />
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={45}
            strokeWidth={5}
            cy="50%"
          >
            {data.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
            ))}
          </Pie>
           <text
                x="50%"
                y="50%"
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-foreground text-2xl font-bold"
            >
                {remainingValue}
            </text>
            <text
                x="50%"
                y="65%"
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-muted-foreground text-sm"
            >
                Remaining
            </text>
        </PieChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
