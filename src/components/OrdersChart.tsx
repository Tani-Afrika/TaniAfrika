'use client';

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { ORDER_STATUS_STYLES } from '@/lib/format';
import type { OrderStatus } from '@/types/supabase';

interface Props {
  data: { status: OrderStatus; count: number }[];
}

// Chart-specific hex values mirroring the Reliable Neighbour Figma tokens in
// globals.css and the semantic status colors used by StatusBadge. Update this
// map if ORDER_STATUS_STYLES' status set changes.
const STATUS_CHART_COLORS: Record<OrderStatus, string> = {
  draft: '#7A9080',
  pending: '#D4A244',
  payment_pending: '#B88628',
  assigned: '#1A7A5A',
  driver_en_route: '#2D8659',
  arrived: '#006044',
  loading: '#705100',
  picked_up: '#1F5F3F',
  in_transit: '#006044',
  delivered: '#1A7A5A',
  completed: '#014D36',
  cancelled: '#7A9080',
  disputed: '#BA1A1A',
};

export default function OrdersChart({ data }: Props) {
  const chartData = data.map((d) => ({
    status: d.status,
    name: ORDER_STATUS_STYLES[d.status].label,
    count: d.count,
    fill: STATUS_CHART_COLORS[d.status],
  }));

  const maxCount = Math.max(1, ...chartData.map((d) => d.count));
  const activeStatuses = chartData.filter((d) => d.count > 0);
  const mobileRows = activeStatuses.length > 0 ? activeStatuses : chartData.slice(0, 5);

  return (
    <div className="w-full">
      {/* Mobile-first status breakdown: eliminates overlapping rotated X-axis labels */}
      <div className="space-y-2.5 sm:hidden">
        {mobileRows.map((entry) => {
          const widthPct = entry.count === 0 ? 0 : Math.max(8, Math.round((entry.count / maxCount) * 100));
          return (
            <div key={entry.status} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#1F1B17]">{entry.name}</span>
                <span className="font-semibold tabular-nums text-[#3F4943]">{entry.count}</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F7F1E5]">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${widthPct}%`, backgroundColor: entry.fill }}
                />
              </div>
            </div>
          );
        })}
        {activeStatuses.length > 0 && activeStatuses.length < chartData.length ? (
          <p className="pt-1 text-[11px] text-[#7A9080]">
            {chartData.length - activeStatuses.length} other statuses have 0 orders.
          </p>
        ) : null}
      </div>

      {/* Desktop/Tablet bar chart */}
      <div className="hidden h-64 w-full sm:block">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#BEC9C1" strokeOpacity={0.6} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: '#3F4943' }}
              axisLine={{ stroke: '#BEC9C1' }}
              tickLine={false}
              interval={0}
              angle={-25}
              textAnchor="end"
              height={56}
            />
            <YAxis tick={{ fontSize: 11, fill: '#3F4943' }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip
              cursor={{ fill: '#F3FAF4' }}
              contentStyle={{
                borderRadius: 12,
                border: '1px solid #BEC9C1',
                backgroundColor: '#FFFFFF',
                color: '#1F1B17',
                fontSize: 13,
              }}
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {chartData.map((entry, i) => (
                <Cell key={i} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
