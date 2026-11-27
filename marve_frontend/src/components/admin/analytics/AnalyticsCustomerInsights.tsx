
"use client";

import {
  ArrowUpRight,
  ArrowDownRight,
  Repeat2,
  UserPlus,
  UsersRound,
  Loader2,
} from "lucide-react";

import type { AnalyticsCustomerInsights as AnalyticsCustomerInsightsType } from "@/src/types/admin/analytics.types";

/* ========================= Types ========================= */

interface AnalyticsCustomerInsightsProps {
  customerInsights: AnalyticsCustomerInsightsType | null;
  isLoading?: boolean;
}

interface CustomerMetric {
  label: string;
  value: number | null;
  change: number | null;
  description: string;
  icon: typeof UsersRound;
}

/* ========================= Helpers ========================= */

function getNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : null;
}

function formatNumber(value: number | null): string {
  if (value === null) return "—";

  return value.toLocaleString("en-IN");
}

function formatPercentage(value: number | null): string {
  if (value === null) return "—";

  return `${value.toFixed(1)}%`;
}

function getChangeLabel(value: number | null): string {
  if (value === null) return "—";

  return `${Math.abs(value).toFixed(1)}%`;
}

function getChangeIcon(value: number | null) {
  if (value === null) return null;

  return value >= 0 ? ArrowUpRight : ArrowDownRight;
}

/* ========================= Component ========================= */

export default function AnalyticsCustomerInsights({
  customerInsights,
  isLoading = false,
}: AnalyticsCustomerInsightsProps) {
  /*
   * Read API values without assuming that optional comparison
   * fields are always available.
   */
  const data = customerInsights as
    | (AnalyticsCustomerInsightsType & Record<string, unknown>)
    | null;

  const totalCustomers = getNumber(data?.totalCustomers);
  const newCustomers = getNumber(data?.newCustomers);
  const returningCustomers = getNumber(data?.returningCustomers);

  const repeatPurchaseRate = getNumber(data?.repeatPurchaseRate);

  const totalSegmentCustomers =
    (newCustomers ?? 0) + (returningCustomers ?? 0);

  const newCustomerPercentage =
    totalSegmentCustomers > 0 && newCustomers !== null
      ? (newCustomers / totalSegmentCustomers) * 100
      : null;

  const returningCustomerPercentage =
    totalSegmentCustomers > 0 && returningCustomers !== null
      ? (returningCustomers / totalSegmentCustomers) * 100
      : null;

  /*
   * Comparison fields are optional. Until the backend provides
   * previous-period comparisons, the UI displays "—".
   */
  const totalCustomersChange = getNumber(data?.totalCustomersChange);
  const newCustomersChange = getNumber(data?.newCustomersChange);
  const returningCustomersChange = getNumber(
    data?.returningCustomersChange,
  );
  const repeatPurchaseRateChange = getNumber(
    data?.repeatPurchaseRateChange,
  );

  const customerMetrics: CustomerMetric[] = [
    {
      label: "Total Customers",
      value: totalCustomers,
      change: totalCustomersChange,
      description: "All registered customers",
      icon: UsersRound,
    },
    {
      label: "New Customers",
      value: newCustomers,
      change: newCustomersChange,
      description: "First-time purchasing customers",
      icon: UserPlus,
    },
    {
      label: "Returning Customers",
      value: returningCustomers,
      change: returningCustomersChange,
      description: "Customers who purchased again",
      icon: Repeat2,
    },
  ];

  const insightText =
    returningCustomerPercentage !== null
      ? returningCustomerPercentage >= 50
        ? "Returning customers represent more than half of the tracked customer segment."
        : "New customers represent more than half of the tracked customer segment."
      : "Customer mix information is not available for this period.";

  const ChangeIcon = getChangeIcon(repeatPurchaseRateChange);

  return (
    <section className="rounded-2xl border border-[#6B3E1E]/10 bg-white shadow-[0_4px_18px_rgba(41,35,31,0.035)]">
      {/* ========================= Header ========================= */}

      <div className="border-b border-[#6B3E1E]/10 px-4 py-4 sm:px-5 sm:py-5 lg:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F8F5F0] text-[#6B3E1E]">
                <UsersRound size={14} strokeWidth={1.8} />
              </span>

              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A0958C]">
                Customer Insights
              </span>
            </div>

            <h2 className="text-base font-semibold text-[#29231F] sm:text-lg">
              Customer Overview
            </h2>

            <p className="mt-1 text-xs leading-5 text-[#8A7D72]">
              Understand customer acquisition, retention
              and repeat purchases.
            </p>
          </div>

          {/* Repeat Purchase Rate */}

          <div className="shrink-0 rounded-xl bg-[#F8F5F0] px-3.5 py-2.5 sm:text-right">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#A0958C]">
              Repeat Purchase Rate
            </p>

            <div className="mt-0.5 flex items-center gap-1.5 sm:justify-end">
              <p className="text-lg font-semibold tracking-[-0.02em] text-[#29231F]">
                {formatPercentage(repeatPurchaseRate)}
              </p>

              {ChangeIcon && (
                <span
                  className={`flex items-center text-[9px] font-semibold ${
                    repeatPurchaseRateChange !== null &&
                    repeatPurchaseRateChange < 0
                      ? "text-red-600"
                      : "text-[#6B3E1E]"
                  }`}
                >
                  <ChangeIcon size={10} />
                  {getChangeLabel(repeatPurchaseRateChange)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ========================= Content ========================= */}

      <div className="p-4 sm:p-5 lg:p-6">
        {isLoading ? (
          <div className="flex min-h-[280px] items-center justify-center">
            <Loader2
              size={25}
              className="animate-spin text-[#6B3E1E]"
            />
          </div>
        ) : (
          <>
            {/* ========================= Metric Cards ========================= */}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {customerMetrics.map((metric) => {
                const Icon = metric.icon;
                const MetricChangeIcon = getChangeIcon(metric.change);

                return (
                  <div
                    key={metric.label}
                    className="group rounded-xl border border-[#6B3E1E]/8 bg-[#F8F5F0] p-3.5 transition-all duration-200 hover:bg-[#FFF9F2]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#6B3E1E] transition-colors duration-200 group-hover:bg-[#6B3E1E] group-hover:text-white">
                        <Icon size={16} strokeWidth={1.7} />
                      </div>

                      {MetricChangeIcon && (
                        <span
                          className={`flex items-center gap-0.5 rounded-full bg-white px-2 py-1 text-[9px] font-semibold ${
                            metric.change !== null && metric.change < 0
                              ? "text-red-600"
                              : "text-[#6B3E1E]"
                          }`}
                        >
                          <MetricChangeIcon size={10} strokeWidth={1.8} />
                          {getChangeLabel(metric.change)}
                        </span>
                      )}
                    </div>

                    <div className="mt-4">
                      <p className="text-[10px] font-medium text-[#8A7D72]">
                        {metric.label}
                      </p>

                      <p className="mt-1 text-xl font-semibold tracking-[-0.02em] text-[#29231F]">
                        {formatNumber(metric.value)}
                      </p>

                      <p className="mt-1 text-[9px] text-[#A0958C]">
                        {metric.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ========================= Customer Split ========================= */}

            <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#6B3E1E]/10 pt-5 lg:grid-cols-[1fr_0.9fr] lg:items-center">
              {/* Left */}

              <div>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-[#39312B]">
                      Customer Mix
                    </h3>

                    <p className="mt-1 text-[10px] text-[#A0958C]">
                      New vs returning customers
                    </p>
                  </div>

                  <span className="text-[10px] font-medium text-[#8A7D72]">
                    {formatNumber(
                      totalSegmentCustomers > 0
                        ? totalSegmentCustomers
                        : null,
                    )}{" "}
                    customers
                  </span>
                </div>

                {/* Horizontal bar */}

                <div className="mt-5 overflow-hidden rounded-full bg-[#F8F5F0]">
                  <div className="flex h-3 w-full">
                    <div
                      className="h-full bg-[#6B3E1E] transition-all duration-500"
                      style={{
                        width: `${newCustomerPercentage ?? 0}%`,
                      }}
                    />

                    <div
                      className="h-full bg-[#C98A50] transition-all duration-500"
                      style={{
                        width: `${returningCustomerPercentage ?? 0}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Legend */}

                <div className="mt-4 grid grid-cols-2 gap-3">
                  {[
                    {
                      label: "New Customers",
                      value: newCustomers,
                      percentage: newCustomerPercentage,
                    },
                    {
                      label: "Returning Customers",
                      value: returningCustomers,
                      percentage: returningCustomerPercentage,
                    },
                  ].map((item, index) => (
                    <div
                      key={item.label}
                      className="flex items-start gap-2"
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          index === 0
                            ? "bg-[#6B3E1E]"
                            : "bg-[#C98A50]"
                        }`}
                      />

                      <div className="min-w-0">
                        <p className="text-[10px] font-medium text-[#8A7D72]">
                          {item.label}
                        </p>

                        <div className="mt-0.5 flex items-baseline gap-1.5">
                          <p className="text-sm font-semibold text-[#29231F]">
                            {formatNumber(item.value)}
                          </p>

                          <span className="text-[9px] text-[#A0958C]">
                            {formatPercentage(item.percentage)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right */}

              <div className="rounded-2xl border border-[#6B3E1E]/8 bg-[#FFF9F2] p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A0958C]">
                      Customer Retention
                    </p>

                    <p className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#29231F]">
                      {formatPercentage(repeatPurchaseRate)}
                    </p>

                    <p className="mt-1 text-[10px] leading-5 text-[#8A7D72]">
                      Percentage of customers who have made
                      more than one purchase.
                    </p>
                  </div>

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#6B3E1E]">
                    <Repeat2 size={18} strokeWidth={1.7} />
                  </div>
                </div>

                {/* Retention progress */}

                <div className="mt-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-medium text-[#A0958C]">
                      Returning customers
                    </span>

                    <span className="text-[9px] font-semibold text-[#6B3E1E]">
                      {formatPercentage(repeatPurchaseRate)}
                    </span>
                  </div>

                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full bg-[#6B3E1E] transition-all duration-500"
                      style={{
                        width: `${Math.min(
                          Math.max(repeatPurchaseRate ?? 0, 0),
                          100,
                        )}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-1.5 border-t border-[#6B3E1E]/8 pt-3">
                  {ChangeIcon && (
                    <ChangeIcon
                      size={12}
                      strokeWidth={1.8}
                      className={
                        repeatPurchaseRateChange !== null &&
                        repeatPurchaseRateChange < 0
                          ? "text-red-600"
                          : "text-[#6B3E1E]"
                      }
                    />
                  )}

                  <span className="text-[10px] font-semibold text-[#6B3E1E]">
                    {getChangeLabel(repeatPurchaseRateChange)}
                  </span>

                  <span className="text-[10px] text-[#A0958C]">
                    vs previous period
                  </span>
                </div>
              </div>
            </div>

            {/* ========================= Insight ========================= */}

            <div className="mt-5 flex flex-col gap-2 rounded-xl border border-[#6B3E1E]/8 bg-[#F8F5F0] px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <UsersRound
                  size={14}
                  strokeWidth={1.7}
                  className="shrink-0 text-[#6B3E1E]"
                />

                <p className="text-[10px] leading-5 text-[#665B53]">
                  {insightText}
                </p>
              </div>

              <span className="shrink-0 text-[10px] font-semibold text-[#6B3E1E]">
                {formatPercentage(returningCustomerPercentage)} returning
              </span>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
