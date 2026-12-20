"use client";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

export function ChartCard({
  title,
  data,
  xKey,
  series,
}: {
  title: string;
  data: Record<string, string | number>[];
  xKey: string;
  series: { key: string; label: string; color: string }[];
}) {
  const config = Object.fromEntries(
    series.map((item) => [item.key, { label: item.label, color: item.color }]),
  );
  return (
    <div className="rounded-md bg-muted/20 p-3">
      <p className="mb-2 text-[13px] text-muted-foreground">{title}</p>
      <ChartContainer config={config} className="aspect-[2.4/1] w-full">
        <AreaChart data={data}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey={xKey} tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} width={32} />
          <ChartTooltip content={<ChartTooltipContent />} />
          {series.map((item) => (
            <Area
              key={item.key}
              type="monotone"
              dataKey={item.key}
              stroke={`var(--color-${item.key})`}
              fill={`var(--color-${item.key})`}
              fillOpacity={0.15}
            />
          ))}
        </AreaChart>
      </ChartContainer>
    </div>
  );
}
