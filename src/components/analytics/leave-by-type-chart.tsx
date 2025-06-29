'use client';

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

const THEME_COLORS = [
    'hsl(var(--chart-1))',
    'hsl(var(--chart-2))',
    'hsl(var(--chart-3))',
    'hsl(var(--chart-4))',
    'hsl(var(--chart-5))',
    'hsl(var(--muted))',
];

export function LeaveByTypeChart({ data }: { data: { name: string; value: number }[] }) {
    const chartConfig = data.reduce((acc, item, index) => {
        acc[item.name] = {
            label: item.name,
            color: THEME_COLORS[index % THEME_COLORS.length],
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
          <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="45%" innerRadius={60} outerRadius={80}>
            {data.map((entry, index) => (
              <Cell key={`cell-${entry.name}`} fill={THEME_COLORS[index % THEME_COLORS.length]} />
            ))}
          </Pie>
          <Legend
            verticalAlign="bottom"
            layout="horizontal"
            content={({ payload }) => (
                <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-4">
                  {payload?.map((entry, index) => (
                    <div key={`item-${index}`} className="flex items-center gap-1.5 text-sm">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                      <span>{entry.value}</span>
                    </div>
                  ))}
                </div>
              )}
            />
        </PieChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
