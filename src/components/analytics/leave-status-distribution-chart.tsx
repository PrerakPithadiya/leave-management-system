
'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import type { LeaveStatus } from '@/lib/types';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import React from 'react';

const STATUS_COLORS: Partial<Record<LeaveStatus, string>> = {
  'Approved': 'hsl(var(--chart-2))',
  'Pending HOD Approval': 'hsl(var(--chart-1))',
  'Pending Principal Approval': 'hsl(var(--chart-4))',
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

    const totalValue = React.useMemo(() => {
        return data.reduce((acc, curr) => acc + curr.value, 0);
    }, [data]);

  return (
    <div className="flex flex-col h-full">
      <ChartContainer config={chartConfig} className="mx-auto aspect-square h-[180px] flex-shrink-0">
        <ResponsiveContainer width="100%" height="100%">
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
            <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} innerRadius={50} startAngle={90} endAngle={450}>
              {data.map((entry) => (
                <Cell key={`cell-${entry.name}`} fill={getStatusColor(entry.name)} />
              ))}
            </Pie>
            <text
                x="50%"
                y="50%"
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-foreground text-2xl font-bold"
            >
                {totalValue.toLocaleString()}
            </text>
            <text
                x="50%"
                y="65%"
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-muted-foreground text-sm"
            >
                Requests
            </text>
          </PieChart>
        </ResponsiveContainer>
      </ChartContainer>
      <div className="flex-1 overflow-y-auto text-sm px-1 -mx-1">
        <Table>
            <TableBody>
                {data.sort((a,b) => b.value - a.value).map((item) => (
                    <TableRow key={item.name} className="border-none">
                        <TableCell className="font-medium flex items-center gap-3 py-1.5 px-2">
                            <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: getStatusColor(item.name) }} />
                            <span>{item.name}</span>
                        </TableCell>
                        <TableCell className="text-right py-1.5 px-2 font-semibold">{item.value}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
      </div>
    </div>
  );
}
