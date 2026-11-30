import React, { useState } from 'react';
import { ActivitySeriesPoint, DateRangePreset } from '../../types/admin';

export type ActivityChartMetric =
  | 'requests'
  | 'offers'
  | 'connections'
  | 'revenue';

interface AdminChartProps {
  series: ActivitySeriesPoint[];
  dateRange: DateRangePreset;
}

const METRIC_META: Record<
  ActivityChartMetric,
  { label: string; unitPrefix?: string; unitSuffix?: string; summaryNote: string }
> = {
  requests: {
    label: 'Requests',
    unitSuffix: ' requests',
    summaryNote: 'Cars wanted & vehicles put forward',
  },
  offers: {
    label: 'Offers',
    unitSuffix: ' offers',
    summaryNote: 'Dealer and agent responses submitted',
  },
  connections: {
    label: 'Connections',
    unitSuffix: ' connections',
    summaryNote: 'Accepted offers connecting both parties',
  },
  revenue: {
    label: 'Revenue',
    unitPrefix: 'K',
    summaryNote: 'Memberships & credit top-ups (ZMW)',
  },
};

export const AdminChart: React.FC<AdminChartProps> = ({ series, dateRange }) => {
  const [metric, setMetric] = useState<ActivityChartMetric>('requests');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const values = series.map((pt) =>
    metric === 'revenue' ? pt.revenueZmw : pt[metric]
  );
  const maxValue = Math.max(1, ...values);
  const totalValue = values.reduce((sum, v) => sum + v, 0);
  const peakIndex = values.indexOf(maxValue);
  const activeIndex = hoveredIndex ?? peakIndex;
  const meta = METRIC_META[metric];

  const formatVal = (val: number) =>
    metric === 'revenue'
      ? `K${val.toLocaleString()}`
      : val.toLocaleString();

  const rangeLabel =
    dateRange === '7d'
      ? 'Last 7 days'
      : dateRange === '30d'
        ? 'Last 30 days'
        : 'Last 90 days';

  return (
    <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-4 sm:p-5 flex flex-col justify-between">
      {/* Header + Segmented Metric Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[15.5px] sm:text-[16px] font-bold text-[#0F1633]">
            Activity Overview
          </h2>
          <p className="text-[12px] text-[#6E758A] mt-0.5">
            {meta.summaryNote} · {rangeLabel}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Activity metric"
          className="grid grid-cols-4 sm:inline-flex items-center p-1 rounded-xl bg-[#F3F5F8] border border-[#E7EAF2] w-full sm:w-auto"
        >
          {(
            ['requests', 'offers', 'connections', 'revenue'] as const
          ).map((key) => {
            const active = metric === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMetric(key)}
                className={`px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer text-center ${
                  active
                    ? 'bg-[#0F1633] text-white'
                    : 'text-[#5C647A] hover:text-[#0F1633]'
                }`}
              >
                {METRIC_META[key].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary Readout */}
      <div className="mt-4 sm:mt-5 flex items-baseline justify-between gap-4 border-b border-[#F0F2F7] pb-3 sm:pb-3.5">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#6E758A]">
            Period Total
          </div>
          <div className="text-[22px] sm:text-[26px] font-bold text-[#0F1633] tabular-nums leading-tight mt-0.5">
            {formatVal(totalValue)}
          </div>
        </div>

        {series[activeIndex] && (
          <div className="text-right">
            <div className="text-[11px] font-medium text-[#6E758A]">
              Selected ({series[activeIndex].label})
            </div>
            <div className="text-[14px] sm:text-[15px] font-bold text-[#0E7A50] tabular-nums mt-0.5">
              {formatVal(values[activeIndex])}
              {meta.unitSuffix && (
                <span className="text-[11.5px] sm:text-[12px] font-medium text-[#5C647A]">
                  {meta.unitSuffix}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Restrained Rounded Bar Chart (inspired by desktop reference) */}
      <div className="mt-4 sm:mt-5 pt-2 sm:pt-4">
        <div className="h-[150px] sm:h-[190px] flex items-end justify-between gap-2 sm:gap-4 px-1">
          {series.map((pt, idx) => {
            const val = values[idx];
            const heightPct = Math.max(12, Math.round((val / maxValue) * 100));
            const isHighlighted = idx === activeIndex;

            return (
              <div
                key={pt.label}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                onClick={() => setHoveredIndex(idx)}
                className="flex-1 flex flex-col items-center justify-end h-full group cursor-pointer"
              >
                {/* Hover / Active Pill Readout */}
                <div
                  className={`mb-2 px-2 py-0.5 rounded-md text-[10.5px] font-bold tabular-nums transition-opacity ${
                    isHighlighted
                      ? 'bg-[#0F1633] text-[#66F7C2] opacity-100'
                      : 'opacity-0 group-hover:opacity-100 bg-[#F3F5F8] text-[#0F1633]'
                  }`}
                >
                  {formatVal(val)}
                </div>

                {/* Rounded Bar */}
                <div className="w-full max-w-[44px] flex-1 flex items-end justify-center">
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-t-[12px] rounded-b-[6px] transition-all duration-200 ${
                      isHighlighted
                        ? 'bg-[#0F1633]'
                        : 'bg-[#BCEFD9] group-hover:bg-[#66F7C2]'
                    }`}
                  />
                </div>

                <span
                  className={`mt-2.5 text-[11.5px] tabular-nums ${
                    isHighlighted
                      ? 'font-bold text-[#0F1633]'
                      : 'font-medium text-[#6E758A]'
                  }`}
                >
                  {pt.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
