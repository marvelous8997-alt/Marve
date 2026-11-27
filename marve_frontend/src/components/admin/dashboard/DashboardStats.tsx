
"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  CircleDollarSign,
  Package,
  ShoppingCart,
  UsersRound,
} from "lucide-react";

import type { DashboardStats as DashboardStatsType } from "@/src/types/admin/dashboard.types";

/* ========================= Props ========================= */

interface DashboardStatsProps {
  stats: DashboardStatsType | null;
  isLoading?: boolean;
}

/* ========================= Types ========================= */

interface DashboardStatItem {
  id: number;
  title: string;
  value: string;
  change: string;
  changeLabel: string;
  trend: "up" | "down";
  icon: React.ElementType;
}

/* ========================= Helpers ========================= */

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
};

const formatNumber = (value: number): string => {
  return new Intl.NumberFormat("en-IN").format(value);
};

const formatChange = (value: number): string => {
  const absoluteValue = Math.abs(value);

  return `${absoluteValue.toFixed(1)}%`;
};

const getSafeNumber = (value: unknown): number => {
  const number = Number(value);

  return Number.isFinite(number) ? number : 0;
};

/* ========================= Component ========================= */

export default function DashboardStats({
  stats,
  isLoading = false,
}: DashboardStatsProps) {
  /* ========================= Dynamic Stats ========================= */

  const dashboardStats: DashboardStatItem[] = [
    {
      id: 1,
      title: "Total Sales",
      value: formatCurrency(
        getSafeNumber(stats?.totalSales.value)
      ),
      change: formatChange(
        getSafeNumber(stats?.totalSales.change)
      ),
      changeLabel: "vs last month",
      trend:
        getSafeNumber(stats?.totalSales.change) >= 0
          ? "up"
          : "down",
      icon: CircleDollarSign,
    },
    {
      id: 2,
      title: "Total Orders",
      value: formatNumber(
        getSafeNumber(stats?.totalOrders.value)
      ),
      change: formatChange(
        getSafeNumber(stats?.totalOrders.change)
      ),
      changeLabel: "vs last month",
      trend:
        getSafeNumber(stats?.totalOrders.change) >= 0
          ? "up"
          : "down",
      icon: ShoppingCart,
    },
    {
      id: 3,
      title: "Total Customers",
      value: formatNumber(
        getSafeNumber(stats?.totalCustomers.value)
      ),
      change: formatChange(
        getSafeNumber(stats?.totalCustomers.change)
      ),
      changeLabel: "vs last month",
      trend:
        getSafeNumber(stats?.totalCustomers.change) >= 0
          ? "up"
          : "down",
      icon: UsersRound,
    },
    {
      id: 4,
      title: "Total Products",
      value: formatNumber(
        getSafeNumber(stats?.totalProducts.value)
      ),
      change: formatChange(
        getSafeNumber(stats?.totalProducts.change)
      ),
      changeLabel: "vs last month",
      trend:
        getSafeNumber(stats?.totalProducts.change) >= 0
          ? "up"
          : "down",
      icon: Package,
    },
  ];

  /* ========================= Component ========================= */

  return (
    <section>
      {/* Section Heading */}

      <div className="mb-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A0958C]">
          Store Performance
        </p>

        <h2 className="mt-1 text-lg font-semibold text-[#29231F]">
          Overview
        </h2>
      </div>

      {/* Stats Grid */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardStats.map((stat) => {
          const Icon = stat.icon;
          const isPositive = stat.trend === "up";

          return (
            <div
              key={stat.id}
              className="group rounded-2xl border border-[#6B3E1E]/10 bg-white p-5 shadow-[0_8px_30px_rgba(41,35,31,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(41,35,31,0.07)]"
            >
              {/* Top Row */}

              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-[#8A7D72]">
                    {stat.title}
                  </p>

                  <p className="mt-2 text-2xl font-semibold tracking-tight text-[#29231F]">
                    {isLoading ? (
                      <span className="inline-block h-7 w-28 animate-pulse rounded-md bg-[#F8F5F0]" />
                    ) : (
                      stat.value
                    )}
                  </p>
                </div>

                {/* Icon */}

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F8F5F0] text-[#6B3E1E] transition-colors duration-200 group-hover:bg-[#6B3E1E] group-hover:text-white">
                  <Icon
                    size={19}
                    strokeWidth={1.7}
                  />
                </div>
              </div>

              {/* Bottom Row */}

              <div className="mt-5 flex items-center gap-2">
                {isLoading ? (
                  <>
                    <span className="h-6 w-14 animate-pulse rounded-full bg-[#F8F5F0]" />

                    <span className="h-3 w-20 animate-pulse rounded bg-[#F8F5F0]" />
                  </>
                ) : (
                  <>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold ${
                        isPositive
                          ? "bg-[#F1F7F2] text-[#4F7A58]"
                          : "bg-[#FBF3ED] text-[#A66A32]"
                      }`}
                    >
                      {isPositive ? (
                        <ArrowUpRight
                          size={12}
                          strokeWidth={2}
                        />
                      ) : (
                        <ArrowDownRight
                          size={12}
                          strokeWidth={2}
                        />
                      )}

                      {stat.change}
                    </span>

                    <span className="text-[10px] text-[#A0958C]">
                      {stat.changeLabel}
                    </span>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
