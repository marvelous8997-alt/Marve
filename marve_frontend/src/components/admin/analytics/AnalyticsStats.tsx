
"use client";

import type { ElementType } from "react";

import {
  ArrowDownRight,
  ArrowUpRight,
  CircleDollarSign,
  Percent,
  ShoppingCart,
  Sparkles,
  UsersRound,
} from "lucide-react";

import type {
  AnalyticsOverview,
} from "@/src/types/admin/analytics.types";

/* =========================================================
   TYPES
========================================================= */

interface AnalyticsStatsProps {
  overview: AnalyticsOverview | null;
  isLoading?: boolean;
}

interface AnalyticsStatItem {
  label: string;
  value: string;
  change: string | null;
  comparison: string;
  trend: "up" | "down";
  icon: ElementType;
  description: string;
}

/* =========================================================
   HELPERS
========================================================= */

type MetricRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is MetricRecord =>
  typeof value === "object" && value !== null;

const getMetricValue = (metric: unknown): number | null => {
  if (typeof metric === "number" && Number.isFinite(metric)) {
    return metric;
  }

  if (typeof metric === "string" && metric.trim() !== "") {
    const parsed = Number(metric);

    return Number.isFinite(parsed) ? parsed : null;
  }

  if (isRecord(metric)) {
    const value =
      metric.value ??
      metric.percentage ??
      metric.rate ??
      metric.count ??
      metric.total;

    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }

    if (typeof value === "string" && value.trim() !== "") {
      const parsed = Number(value);

      return Number.isFinite(parsed) ? parsed : null;
    }
  }

  return null;
};

const getMetricChange = (metric: unknown): number | null => {
  if (!isRecord(metric)) return null;

  const change =
    metric.change ??
    metric.changePercentage ??
    metric.growth;

  if (typeof change === "number" && Number.isFinite(change)) {
    return change;
  }

  if (typeof change === "string" && change.trim() !== "") {
    const parsed = Number(change.replace("%", ""));

    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
};

const getMetricTrend = (
  metric: unknown,
  change: number | null
): "up" | "down" => {
  if (isRecord(metric)) {
    if (metric.trend === "up" || metric.trend === "down") {
      return metric.trend;
    }
  }

  return change !== null && change < 0 ? "down" : "up";
};

const formatCurrency = (value: number | null): string => {
  if (value === null) return "—";

  return `₹${value.toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;
};

const formatNumber = (value: number | null): string => {
  if (value === null) return "—";

  return value.toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  });
};

const formatPercentage = (value: number | null): string => {
  if (value === null) return "—";

  return `${value.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}%`;
};

const formatChange = (change: number | null): string | null => {
  if (change === null) return null;

  return `${Math.abs(change).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}%`;
};

/* =========================================================
   COMPONENT
========================================================= */

export default function AnalyticsStats({
  overview,
  isLoading = false,
}: AnalyticsStatsProps) {
  const overviewData = overview as
    | (AnalyticsOverview & MetricRecord)
    | null;

  const totalRevenue = overviewData?.totalRevenue;
  const totalOrders = overviewData?.totalOrders;
  const averageOrderValue = overviewData?.averageOrderValue;
  const conversionRate = overviewData?.conversionRate;
  const returningCustomers = overviewData?.returningCustomers;

  const createStat = (
    label: string,
    metric: unknown,
    icon: ElementType,
    description: string,
    formatter: (value: number | null) => string
  ): AnalyticsStatItem => {
    const value = getMetricValue(metric);
    const change = getMetricChange(metric);

    return {
      label,
      value: formatter(value),
      change: formatChange(change),
      comparison: "vs previous period",
      trend: getMetricTrend(metric, change),
      icon,
      description,
    };
  };

  const stats: AnalyticsStatItem[] = [
    createStat(
      "Total Revenue",
      totalRevenue,
      CircleDollarSign,
      "Revenue generated",
      formatCurrency
    ),

    createStat(
      "Total Orders",
      totalOrders,
      ShoppingCart,
      "Orders received",
      formatNumber
    ),

    createStat(
      "Average Order Value",
      averageOrderValue,
      Sparkles,
      "Average revenue per order",
      formatCurrency
    ),

    createStat(
      "Conversion Rate",
      conversionRate,
      Percent,
      "Visitors converted to orders",
      formatPercentage
    ),

    createStat(
      "Returning Customers",
      returningCustomers,
      UsersRound,
      "Customers who purchased again",
      formatPercentage
    ),
  ];

  return (
    <section>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;

          const isPositive = stat.trend === "up";

          return (
            <div
              key={stat.label}
              className="group rounded-2xl border border-[#6B3E1E]/10 bg-white p-4 shadow-[0_4px_18px_rgba(41,35,31,0.035)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(41,35,31,0.07)] sm:p-5"
            >
              {/* ========================= Top ========================= */}

              <div className="flex items-start justify-between gap-3">
                {/* Icon */}

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F8F5F0] text-[#6B3E1E] transition-colors duration-200 group-hover:bg-[#6B3E1E] group-hover:text-white">
                  <Icon
                    size={19}
                    strokeWidth={1.7}
                  />
                </div>

                {/* Change */}

                {isLoading ? (
                  <div className="h-6 w-16 animate-pulse rounded-full bg-[#F8F5F0]" />
                ) : stat.change !== null ? (
                  <div
                    className={`flex items-center gap-0.5 rounded-full px-2 py-1 text-[10px] font-semibold ${
                      isPositive
                        ? "bg-[#6B3E1E]/8 text-[#6B3E1E]"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {isPositive ? (
                      <ArrowUpRight
                        size={12}
                        strokeWidth={1.8}
                      />
                    ) : (
                      <ArrowDownRight
                        size={12}
                        strokeWidth={1.8}
                      />
                    )}

                    <span>{stat.change}</span>
                  </div>
                ) : null}
              </div>

              {/* ========================= Content ========================= */}

              <div className="mt-5">
                <p className="text-[11px] font-medium text-[#8A7D72]">
                  {stat.label}
                </p>

                {isLoading ? (
                  <div className="mt-2 h-7 w-28 animate-pulse rounded-md bg-[#F8F5F0]" />
                ) : (
                  <p className="mt-1 text-xl font-semibold tracking-[-0.02em] text-[#29231F] sm:text-[22px]">
                    {stat.value}
                  </p>
                )}

                <p className="mt-1.5 truncate text-[10px] text-[#A0958C]">
                  {stat.description}
                </p>
              </div>

              {/* ========================= Comparison ========================= */}

              <div className="mt-4 flex items-center gap-1.5 border-t border-[#6B3E1E]/8 pt-3">
                {isLoading ? (
                  <div className="h-3 w-12 animate-pulse rounded bg-[#F8F5F0]" />
                ) : stat.change !== null ? (
                  <span
                    className={`text-[10px] font-semibold ${
                      isPositive
                        ? "text-[#6B3E1E]"
                        : "text-red-600"
                    }`}
                  >
                    {isPositive ? "+" : "-"}
                    {stat.change}
                  </span>
                ) : (
                  <span className="text-[10px] font-semibold text-[#A0958C]">
                    —
                  </span>
                )}

                <span className="truncate text-[10px] text-[#A0958C]">
                  {stat.comparison}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
