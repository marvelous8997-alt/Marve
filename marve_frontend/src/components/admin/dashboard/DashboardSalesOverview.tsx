
"use client";

import {
  CalendarDays,
  TrendingUp,
} from "lucide-react";

import type {
  DashboardPeriod,
  SalesOverview,
} from "@/src/types/admin/dashboard.types";

/* ========================= Props ========================= */

interface DashboardSalesOverviewProps {
  salesOverview: SalesOverview | null;
  period: DashboardPeriod;
  isLoading?: boolean;
  onPeriodChange: (period: DashboardPeriod) => void;
}

/* ========================= Types ========================= */

interface SalesChartPoint {
  label: string;
  sales: number;
  orders: number;
  x: number;
  y: number;
}

/* ========================= Constants ========================= */

const PERIODS: {
  label: string;
  value: DashboardPeriod;
}[] = [
  { label: "7 Days", value: "7D" },
  { label: "30 Days", value: "30D" },
  { label: "90 Days", value: "90D" },
  { label: "1 Year", value: "1Y" },
];

/* ========================= Helpers ========================= */

function getSafeNumber(value: unknown): number {
  const number = Number(value);

  return Number.isFinite(number) ? number : 0;
}

function formatCurrency(value: number): string {
  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(1)}L`;
  }

  if (value >= 1000) {
    return `₹${(value / 1000).toFixed(0)}K`;
  }

  return `₹${value}`;
}

function formatFullCurrency(value: number): string {
  return `₹${value.toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;
}

function getPeriodLabel(period: DashboardPeriod): string {
  switch (period) {
    case "7D":
      return "Last 7 days";

    case "30D":
      return "Last 30 days";

    case "90D":
      return "Last 90 days";

    case "1Y":
      return "Last 12 months";

    default:
      return "Sales performance";
  }
}

/* ========================= Component ========================= */

export default function DashboardSalesOverview({
  salesOverview,
  period,
  isLoading = false,
  onPeriodChange,
}: DashboardSalesOverviewProps) {
  /* ========================= API Data ========================= */

  const chartData = Array.isArray(salesOverview?.chartData)
    ? salesOverview.chartData
    : [];

  const totalSales = getSafeNumber(
    salesOverview?.totalSales
  );

  const totalOrders = getSafeNumber(
    salesOverview?.totalOrders
  );

  const averageOrderValue = getSafeNumber(
    salesOverview?.averageOrderValue
  );

  const maxSales = Math.max(
    0,
    ...chartData.map((item) =>
      getSafeNumber(item.totalSales)
    )
  );

  /* ========================= Chart Dimensions ========================= */

  const chartWidth = 800;
  const chartHeight = 280;
  const chartTop = 20;
  const chartBottom = 235;
  const chartLeft = 18;
  const chartRight = 782;

  const chartRange = chartBottom - chartTop;

  /* ========================= Chart Points ========================= */

  const points: SalesChartPoint[] = chartData.map(
    (item, index) => {
      const x =
        chartData.length === 1
          ? chartWidth / 2
          : chartLeft +
            (index / (chartData.length - 1)) *
              (chartRight - chartLeft);

      const sales = getSafeNumber(item.totalSales);

      const y =
        maxSales > 0
          ? chartBottom -
            (sales / maxSales) * chartRange
          : chartBottom;

      return {
        label: item.label,
        sales,
        orders: getSafeNumber(item.totalOrders),
        x,
        y,
      };
    }
  );

  /* ========================= Chart Paths ========================= */

  const linePath = points
    .map((point, index) => {
      if (index === 0) {
        return `M ${point.x} ${point.y}`;
      }

      const previous = points[index - 1];

      const controlX =
        (previous.x + point.x) / 2;

      return `C ${controlX} ${previous.y}, ${controlX} ${point.y}, ${point.x} ${point.y}`;
    })
    .join(" ");

  const areaPath =
    points.length > 0
      ? `
        ${linePath}
        L ${points[points.length - 1].x} ${chartBottom}
        L ${points[0].x} ${chartBottom}
        Z
      `
      : "";

  /* ========================= Component ========================= */

  return (
    <section className="rounded-2xl border border-[#6B3E1E]/10 bg-white shadow-[0_8px_30px_rgba(41,35,31,0.04)]">
      {/* ========================= Header ========================= */}

      <div className="flex flex-col gap-4 border-b border-[#6B3E1E]/10 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-[#29231F]">
              Sales Overview
            </h2>

            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F8F5F0] text-[#6B3E1E]">
              <TrendingUp
                size={13}
                strokeWidth={1.8}
              />
            </span>
          </div>

          <p className="mt-1 text-xs text-[#8A7D72]">
            Track your store sales and order performance.
          </p>
        </div>

        {/* Period Selector */}

        <div className="flex flex-wrap items-center gap-2 self-start rounded-xl border border-[#6B3E1E]/10 bg-[#F8F5F0] p-1">
          {PERIODS.map((item) => {
            const active = period === item.value;

            return (
              <button
                key={item.value}
                type="button"
                disabled={isLoading}
                onClick={() => onPeriodChange(item.value)}
                className={`rounded-lg px-3 py-1.5 text-[11px] font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
                  active
                    ? "bg-white text-[#6B3E1E] shadow-sm"
                    : "text-[#8A7D72] hover:text-[#6B3E1E]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================= Summary ========================= */}

      <div className="grid grid-cols-1 divide-y divide-[#6B3E1E]/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {/* Total Sales */}

        <div className="p-5 sm:px-6">
          <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#A0958C]">
            Total Sales
          </p>

          <p className="mt-1.5 text-xl font-semibold text-[#29231F]">
            {isLoading ? (
              <span className="inline-block h-7 w-32 animate-pulse rounded-md bg-[#F8F5F0]" />
            ) : (
              formatFullCurrency(totalSales)
            )}
          </p>
        </div>

        {/* Total Orders */}

        <div className="p-5 sm:px-6">
          <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#A0958C]">
            Total Orders
          </p>

          <p className="mt-1.5 text-xl font-semibold text-[#29231F]">
            {isLoading ? (
              <span className="inline-block h-7 w-20 animate-pulse rounded-md bg-[#F8F5F0]" />
            ) : (
              totalOrders.toLocaleString("en-IN")
            )}
          </p>
        </div>

        {/* Average Order Value */}

        <div className="p-5 sm:px-6">
          <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#A0958C]">
            Average Order Value
          </p>

          <p className="mt-1.5 text-xl font-semibold text-[#29231F]">
            {isLoading ? (
              <span className="inline-block h-7 w-28 animate-pulse rounded-md bg-[#F8F5F0]" />
            ) : (
              formatFullCurrency(averageOrderValue)
            )}
          </p>
        </div>
      </div>

      {/* ========================= Chart ========================= */}

      <div className="p-5 sm:p-6">
        {/* Chart Header */}

        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#6B3E1E]" />

            <span className="text-xs font-medium text-[#665B53]">
              Sales
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-[#A0958C]">
            <CalendarDays
              size={13}
              strokeWidth={1.6}
            />

            <span>
              {getPeriodLabel(period)}
            </span>
          </div>
        </div>

        {/* Responsive Chart */}

        <div className="w-full overflow-hidden">
          {isLoading ? (
            <div className="flex h-[220px] w-full animate-pulse items-end gap-3 px-4 pb-8">
              {[35, 55, 42, 75, 60, 90, 68].map(
                (height, index) => (
                  <div
                    key={index}
                    className="flex-1 rounded-t-md bg-[#F8F5F0]"
                    style={{
                      height: `${height}%`,
                    }}
                  />
                )
              )}
            </div>
          ) : points.length === 0 ? (
            <div className="flex min-h-[220px] flex-col items-center justify-center gap-2">
              <TrendingUp
                size={28}
                strokeWidth={1.5}
                className="text-[#C5B9AD]"
              />

              <p className="text-sm font-medium text-[#8A7D72]">
                No sales data available
              </p>

              <p className="text-xs text-[#A0958C]">
                Sales data will appear here once available.
              </p>
            </div>
          ) : (
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="h-auto min-h-[220px] w-full"
              preserveAspectRatio="none"
              role="img"
              aria-label="Sales overview chart"
            >
              {/* Horizontal Grid */}

              {[0, 1, 2, 3, 4].map((line) => {
                const y =
                  chartTop +
                  (line / 4) *
                    (chartBottom - chartTop);

                return (
                  <line
                    key={line}
                    x1={chartLeft}
                    x2={chartRight}
                    y1={y}
                    y2={y}
                    stroke="#6B3E1E"
                    strokeOpacity="0.08"
                    strokeWidth="1"
                    strokeDasharray="4 6"
                  />
                );
              })}

              {/* Area */}

              {points.length > 1 && (
                <path
                  d={areaPath}
                  fill="#C98A50"
                  fillOpacity="0.08"
                />
              )}

              {/* Main Line */}

              {points.length > 1 && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#6B3E1E"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Data Points */}

              {points.map((point, index) => (
                <g key={`${point.label}-${index}`}>
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r="6"
                    fill="white"
                    stroke="#6B3E1E"
                    strokeWidth="2.5"
                  />

                  <circle
                    cx={point.x}
                    cy={point.y}
                    r="2.5"
                    fill="#C98A50"
                  />
                </g>
              ))}

              {/* X Axis Labels */}

              {points.map((point, index) => (
                <text
                  key={`label-${point.label}-${index}`}
                  x={point.x}
                  y="263"
                  textAnchor="middle"
                  fontSize="10"
                  fill="#A0958C"
                >
                  {point.label}
                </text>
              ))}
            </svg>
          )}
        </div>

        {/* Bottom Hint */}

        <div className="mt-2 flex items-center justify-between border-t border-[#6B3E1E]/5 pt-3">
          <span className="text-[10px] text-[#A0958C]">
            Sales performance
          </span>

          <span className="text-[10px] font-medium text-[#6B3E1E]">
            Peak:{" "}
            {isLoading
              ? "Loading..."
              : formatCurrency(maxSales)}
          </span>
        </div>
      </div>
    </section>
  );
}
