
"use client";

import {
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  ChevronRight,
  ShoppingBag,
  TrendingUp,
  Loader2,
} from "lucide-react";

import type {
  AnalyticsCategoryPerformance as AnalyticsCategoryPerformanceType,
} from "@/src/types/admin/analytics.types";

/* ========================= Types ========================= */

interface AnalyticsCategoryPerformanceProps {
  categoryPerformance: AnalyticsCategoryPerformanceType | null;
  isLoading?: boolean;
}

interface CategoryPerformanceItem {
  id: number | string;
  name: string;
  revenue: number;
  orders: number;
  unitsSold: number;
  growth: number | null;
}

/* ========================= Helpers ========================= */

function getNumber(value: unknown, fallback = 0): number {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : fallback;
}

function getOptionalNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : null;
}

function formatCurrency(value: number) {
  return `₹${value.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
}

function formatCompactCurrency(value: number) {
  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(1)}L`;
  }

  if (value >= 1000) {
    return `₹${(value / 1000).toFixed(0)}K`;
  }

  return `₹${value.toLocaleString("en-IN")}`;
}

function formatNumber(value: number) {
  return value.toLocaleString("en-IN");
}

/* ========================= Component ========================= */

export default function AnalyticsCategoryPerformance({
  categoryPerformance,
  isLoading = false,
}: AnalyticsCategoryPerformanceProps) {
  const response = categoryPerformance as
    | (AnalyticsCategoryPerformanceType & Record<string, unknown>)
    | null;

  const rawCategories = Array.isArray(response?.categories)
    ? response.categories
    : [];

  const categories: CategoryPerformanceItem[] = rawCategories.map(
    (category, index) => {
      const item = category as unknown as Record<string, unknown>;

      return {
        id: (item.id as number | string) ?? index,
        name: String(item.name ?? "Unnamed Category"),
        revenue: getNumber(item.revenue),
        orders: getNumber(item.orders),
        unitsSold: getNumber(item.unitsSold),
        growth: getOptionalNumber(item.growth),
      };
    },
  );

  /*
   * Prefer backend summary totals. If they are not supplied,
   * calculate the totals from the returned category records.
   */
  const calculatedRevenue = categories.reduce(
    (sum, category) => sum + category.revenue,
    0,
  );

  const calculatedOrders = categories.reduce(
    (sum, category) => sum + category.orders,
    0,
  );

  const calculatedUnits = categories.reduce(
    (sum, category) => sum + category.unitsSold,
    0,
  );

  const totalRevenue =
    getOptionalNumber(response?.totalRevenue) ?? calculatedRevenue;

  const totalOrders =
    getOptionalNumber(response?.totalOrders) ?? calculatedOrders;

  const totalUnits =
    getOptionalNumber(response?.totalUnitsSold) ?? calculatedUnits;

  const maxRevenue = Math.max(
    0,
    ...categories.map((category) => category.revenue),
  );

  const getRevenuePercentage = (revenue: number) => {
    if (maxRevenue <= 0) return 0;

    return Math.min((revenue / maxRevenue) * 100, 100);
  };

  const getRevenueShare = (revenue: number) => {
    if (totalRevenue <= 0) return 0;

    return (revenue / totalRevenue) * 100;
  };

  const getAverageOrderValue = (category: CategoryPerformanceItem) => {
    if (category.orders <= 0) return 0;

    return Math.round(category.revenue / category.orders);
  };

  const renderGrowth = (growth: number | null) => {
    if (growth === null) return "—";

    const GrowthIcon = growth >= 0 ? ArrowUpRight : ArrowDownRight;

    return (
      <span
        className={`inline-flex items-center gap-0.5 ${
          growth < 0 ? "text-red-600" : "text-[#6B3E1E]"
        }`}
      >
        <GrowthIcon size={10} strokeWidth={1.8} />
        {Math.abs(growth).toFixed(1)}%
      </span>
    );
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-[#6B3E1E]/10 bg-white shadow-[0_4px_18px_rgba(41,35,31,0.035)]">
      {/* ========================= Header ========================= */}

      <div className="border-b border-[#6B3E1E]/10 px-4 py-4 sm:px-5 sm:py-5 lg:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F8F5F0] text-[#6B3E1E]">
                <BarChart3 size={14} strokeWidth={1.8} />
              </span>

              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A0958C]">
                Category Insights
              </span>
            </div>

            <h2 className="text-base font-semibold text-[#29231F] sm:text-lg">
              Category Performance
            </h2>

            <p className="mt-1 max-w-2xl text-xs leading-5 text-[#8A7D72]">
              Compare revenue, orders and product demand
              across your store categories.
            </p>
          </div>

          {/* Summary */}

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-[#F8F5F0] px-3 py-2.5">
              <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-[#A0958C]">
                Revenue
              </p>

              <p className="mt-0.5 text-xs font-semibold text-[#29231F] sm:text-sm">
                {formatCompactCurrency(totalRevenue)}
              </p>
            </div>

            <div className="rounded-xl bg-[#F8F5F0] px-3 py-2.5">
              <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-[#A0958C]">
                Orders
              </p>

              <p className="mt-0.5 text-xs font-semibold text-[#29231F] sm:text-sm">
                {formatNumber(totalOrders)}
              </p>
            </div>

            <div className="rounded-xl bg-[#F8F5F0] px-3 py-2.5">
              <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-[#A0958C]">
                Units
              </p>

              <p className="mt-0.5 text-xs font-semibold text-[#29231F] sm:text-sm">
                {formatNumber(totalUnits)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ========================= Loading ========================= */}

      {isLoading ? (
        <div className="flex min-h-[280px] items-center justify-center">
          <Loader2
            size={25}
            className="animate-spin text-[#6B3E1E]"
          />
        </div>
      ) : categories.length === 0 ? (
        <div className="flex min-h-[240px] flex-col items-center justify-center px-4 text-center">
          <ShoppingBag
            size={30}
            strokeWidth={1.4}
            className="text-[#A0958C]"
          />

          <p className="mt-3 text-sm font-semibold text-[#39312B]">
            No category performance data
          </p>

          <p className="mt-1 text-xs text-[#8A7D72]">
            Category sales information will appear here once orders are available.
          </p>
        </div>
      ) : (
        <>
          {/* ========================= Desktop ========================= */}

          <div className="hidden md:block">
            {/* Table Header */}

            <div className="grid grid-cols-[minmax(180px,1.5fr)_1fr_0.8fr_0.8fr_0.9fr] items-center gap-4 border-b border-[#6B3E1E]/8 bg-[#F8F5F0]/50 px-5 py-3 lg:px-6">
              <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#A0958C]">
                Category
              </span>

              <span className="text-right text-[9px] font-semibold uppercase tracking-[0.12em] text-[#A0958C]">
                Revenue
              </span>

              <span className="text-right text-[9px] font-semibold uppercase tracking-[0.12em] text-[#A0958C]">
                Orders
              </span>

              <span className="text-right text-[9px] font-semibold uppercase tracking-[0.12em] text-[#A0958C]">
                Units Sold
              </span>

              <span className="text-right text-[9px] font-semibold uppercase tracking-[0.12em] text-[#A0958C]">
                Growth
              </span>
            </div>

            {/* Rows */}

            <div>
              {categories.map((category, index) => {
                const revenuePercentage = getRevenuePercentage(
                  category.revenue,
                );

                const averageOrderValue =
                  getAverageOrderValue(category);

                const revenueShare = getRevenueShare(
                  category.revenue,
                );

                return (
                  <div
                    key={category.id}
                    className={`group grid grid-cols-[minmax(180px,1.5fr)_1fr_0.8fr_0.8fr_0.9fr] items-center gap-4 px-5 py-4 transition-colors duration-200 hover:bg-[#FFF9F2] lg:px-6 ${
                      index !== categories.length - 1
                        ? "border-b border-[#6B3E1E]/8"
                        : ""
                    }`}
                  >
                    {/* Category */}

                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F8F5F0] text-[#6B3E1E]">
                        <ShoppingBag size={14} strokeWidth={1.7} />
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-xs font-semibold text-[#39312B]">
                            {category.name}
                          </p>

                          {index === 0 && (
                            <span className="shrink-0 rounded-full bg-[#6B3E1E]/10 px-1.5 py-0.5 text-[8px] font-semibold text-[#6B3E1E]">
                              Top
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-[9px] text-[#A0958C]">
                          AOV {formatCurrency(averageOrderValue)}
                        </p>

                        <div className="mt-2 h-1 w-full max-w-[150px] overflow-hidden rounded-full bg-[#F8F5F0]">
                          <div
                            className="h-full rounded-full bg-[#6B3E1E] transition-all duration-500"
                            style={{
                              width: `${revenuePercentage}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Revenue */}

                    <div className="text-right">
                      <p className="text-xs font-semibold text-[#29231F]">
                        {formatCurrency(category.revenue)}
                      </p>

                      <p className="mt-0.5 text-[9px] text-[#A0958C]">
                        {revenueShare.toFixed(1)}% of total
                      </p>
                    </div>

                    {/* Orders */}

                    <div className="text-right">
                      <p className="text-xs font-semibold text-[#29231F]">
                        {formatNumber(category.orders)}
                      </p>

                      <p className="mt-0.5 text-[9px] text-[#A0958C]">
                        orders
                      </p>
                    </div>

                    {/* Units */}

                    <div className="text-right">
                      <p className="text-xs font-semibold text-[#29231F]">
                        {formatNumber(category.unitsSold)}
                      </p>

                      <p className="mt-0.5 text-[9px] text-[#A0958C]">
                        units
                      </p>
                    </div>

                    {/* Growth */}

                    <div className="text-right">
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#F8F5F0] px-2 py-1 text-[9px] font-semibold">
                        {renderGrowth(category.growth)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ========================= Mobile ========================= */}

          <div className="divide-y divide-[#6B3E1E]/8 md:hidden">
            {categories.map((category, index) => {
              const revenuePercentage = getRevenuePercentage(
                category.revenue,
              );

              const revenueShare = getRevenueShare(
                category.revenue,
              );

              const averageOrderValue =
                getAverageOrderValue(category);

              return (
                <div key={category.id} className="p-4">
                  {/* Header */}

                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F8F5F0] text-[#6B3E1E]">
                      <ShoppingBag size={15} strokeWidth={1.7} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-semibold text-[#39312B]">
                              {category.name}
                            </p>

                            {index === 0 && (
                              <span className="rounded-full bg-[#6B3E1E]/10 px-1.5 py-0.5 text-[8px] font-semibold text-[#6B3E1E]">
                                Top
                              </span>
                            )}
                          </div>

                          <p className="mt-1 text-[9px] text-[#A0958C]">
                            AOV {formatCurrency(averageOrderValue)}
                          </p>
                        </div>

                        <span className="flex shrink-0 items-center gap-0.5 rounded-full bg-[#F8F5F0] px-2 py-1 text-[9px] font-semibold">
                          {renderGrowth(category.growth)}
                        </span>
                      </div>

                      {/* Revenue */}

                      <div className="mt-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] text-[#A0958C]">
                            Revenue
                          </span>

                          <span className="text-xs font-semibold text-[#29231F]">
                            {formatCurrency(category.revenue)}
                          </span>
                        </div>

                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#F8F5F0]">
                          <div
                            className="h-full rounded-full bg-[#6B3E1E] transition-all duration-500"
                            style={{
                              width: `${revenuePercentage}%`,
                            }}
                          />
                        </div>

                        <p className="mt-1 text-right text-[8px] text-[#A0958C]">
                          {revenueShare.toFixed(1)}% of total revenue
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Stats */}

                  <div className="mt-4 grid grid-cols-3 gap-2 pl-12">
                    <div className="rounded-lg bg-[#F8F5F0] px-2.5 py-2">
                      <p className="text-[8px] text-[#A0958C]">
                        Orders
                      </p>

                      <p className="mt-0.5 text-[11px] font-semibold text-[#29231F]">
                        {formatNumber(category.orders)}
                      </p>
                    </div>

                    <div className="rounded-lg bg-[#F8F5F0] px-2.5 py-2">
                      <p className="text-[8px] text-[#A0958C]">
                        Units
                      </p>

                      <p className="mt-0.5 text-[11px] font-semibold text-[#29231F]">
                        {formatNumber(category.unitsSold)}
                      </p>
                    </div>

                    <div className="rounded-lg bg-[#F8F5F0] px-2.5 py-2">
                      <p className="text-[8px] text-[#A0958C]">
                        Growth
                      </p>

                      <p className="mt-0.5 text-[11px] font-semibold">
                        {renderGrowth(category.growth)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ========================= Footer ========================= */}

      <div className="border-t border-[#6B3E1E]/10 px-4 py-3.5 sm:px-5 lg:px-6">
        <div className="group flex w-full items-center justify-center gap-1.5 text-[10px] font-semibold text-[#6B3E1E] transition-colors duration-200 hover:text-[#A66A32]">
          Category performance overview

          <ChevronRight
            size={13}
            strokeWidth={1.8}
            className="transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </div>
      </div>
    </section>
  );
}
