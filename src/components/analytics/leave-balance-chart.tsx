
'use client';

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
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
    const total = data.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-[250px]">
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
            innerRadius={60}
            strokeWidth={5}
          >
            {data.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
            ))}
          </Pie>
          <Legend
            iconSize={10}
            layout="horizontal"
            verticalAlign="bottom"
            align="center"
            wrapperStyle={{
                bottom: 0,
                left: '50%',
                transform: 'translateX(-50%)',
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
