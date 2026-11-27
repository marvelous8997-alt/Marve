
"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  PackageCheck,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react";

import type {
  AnalyticsOrdersOverview as AnalyticsOrdersOverviewType,
  AnalyticsOrderStatusItem,
} from "@/src/types/admin/analytics.types";

/* =========================================================
   TYPES
========================================================= */

interface AnalyticsOrdersOverviewProps {
  ordersOverview: AnalyticsOrdersOverviewType | null;
  isLoading?: boolean;
}

interface StatusConfig {
  label: string;
  description: string;
  icon: typeof Clock3;
}

interface NormalizedStatus {
  label: string;
  count: number;
  percentage: number;
  description: string;
  icon: typeof Clock3;
}

/* =========================================================
   CONSTANTS
========================================================= */

const STATUS_CONFIG: Record<string, StatusConfig> = {
  DELIVERED: {
    label: "Delivered",
    description: "Successfully completed",
    icon: CheckCircle2,
  },

  SHIPPED: {
    label: "Shipped",
    description: "Currently in transit",
    icon: Truck,
  },

  OUT_FOR_DELIVERY: {
    label: "Out for Delivery",
    description: "On the way to customer",
    icon: Truck,
  },

  PROCESSING: {
    label: "Processing",
    description: "Being prepared",
    icon: PackageCheck,
  },

  CONFIRMED: {
    label: "Confirmed",
    description: "Order confirmed",
    icon: CheckCircle2,
  },

  PENDING: {
    label: "Pending",
    description: "Awaiting confirmation",
    icon: Clock3,
  },

  PENDING_PAYMENT: {
    label: "Pending Payment",
    description: "Awaiting payment",
    icon: Clock3,
  },

  CANCELLED: {
    label: "Cancelled",
    description: "Cancelled orders",
    icon: XCircle,
  },

  RETURN_REQUESTED: {
    label: "Return Requested",
    description: "Return requested by customer",
    icon: PackageCheck,
  },

  RETURNED: {
    label: "Returned",
    description: "Returned orders",
    icon: PackageCheck,
  },
};

/* =========================================================
   HELPERS
========================================================= */

type MetricRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is MetricRecord =>
  typeof value === "object" && value !== null;

function getNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);

    return Number.isFinite(parsed) ? parsed : null;
  }

  if (isRecord(value)) {
    return getNumber(
      value.value ??
      value.count ??
      value.percentage ??
      value.rate ??
      value.total
    );
  }

  return null;
}

function formatNumber(value: number): string {
  return value.toLocaleString("en-IN");
}

function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}

function normalizeStatusKey(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) {
    return "UNKNOWN";
  }

  return value
    .trim()
    .replace(/([a-z])([A-Z])/g, "$1_$2")
    .replace(/[\s-]+/g, "_")
    .toUpperCase();
}

function getStatusConfig(key: string): StatusConfig {
  return (
    STATUS_CONFIG[key] ?? {
      label: key
        .toLowerCase()
        .split("_")
        .map((word) =>
          word.charAt(0).toUpperCase() + word.slice(1)
        )
        .join(" "),
      description: "Order status",
      icon: ShoppingBag,
    }
  );
}

function getRateChange(value: unknown): number | null {
  if (!isRecord(value)) return null;

  return getNumber(
    value.change ??
    value.changePercentage ??
    value.growth
  );
}

/* =========================================================
   COMPONENT
========================================================= */

export default function AnalyticsOrdersOverview({
  ordersOverview,
  isLoading = false,
}: AnalyticsOrdersOverviewProps) {
const rawStatuses = ordersOverview?.statuses ?? [];

const calculatedTotal = rawStatuses.reduce(
  (sum, status) => sum + (getNumber(status.count) ?? 0),
  0,
);

const totalOrders =
  ordersOverview?.totalOrders ?? calculatedTotal;

const statuses: NormalizedStatus[] = rawStatuses.map(
  (status) => {
    // Supports both backend `key` and frontend `status`.
    const rawKey = (status as AnalyticsOrderStatusItem & {
      key?: string;
    }).status ??
      (status as AnalyticsOrderStatusItem & {
        key?: string;
      }).key;

    const key = normalizeStatusKey(rawKey);
    const config = getStatusConfig(key);

    return {
      label: status.label || config.label,
      description: config.description,
      icon: config.icon,
      count: getNumber(status.count) ?? 0,
      percentage: getNumber(status.percentage) ?? 0,
    };
  },
);

const deliveredOrders =
  ordersOverview?.deliveredOrders ?? 0;

const cancelledOrders =
  ordersOverview?.cancelledOrders ?? 0;

const completionRate =
  ordersOverview?.deliveryRate ??
  (totalOrders > 0
    ? (deliveredOrders / totalOrders) * 100
    : 0);

const cancellationRate =
  ordersOverview?.cancellationRate ??
  (totalOrders > 0
    ? (cancelledOrders / totalOrders) * 100
    : 0);

const completionChange =
  ordersOverview?.deliveryRateChange ?? null;

const cancellationChange =
  ordersOverview?.cancellationRateChange ?? null;

  return (
    <section className="rounded-2xl border border-[#6B3E1E]/10 bg-white shadow-[0_4px_18px_rgba(41,35,31,0.035)]">
      {/* ========================= Header ========================= */}

      <div className="border-b border-[#6B3E1E]/10 px-4 py-4 sm:px-5 sm:py-5 lg:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F8F5F0] text-[#6B3E1E]">
                <ShoppingBag
                  size={14}
                  strokeWidth={1.8}
                />
              </span>

              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A0958C]">
                Order Flow
              </span>
            </div>

            <h2 className="text-base font-semibold text-[#29231F] sm:text-lg">
              Orders Overview
            </h2>

            <p className="mt-1 text-xs leading-5 text-[#8A7D72]">
              Understand how orders move through your store.
            </p>
          </div>

          {/* Total Orders */}

          <div className="shrink-0 rounded-xl bg-[#F8F5F0] px-3.5 py-2.5 sm:text-right">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#A0958C]">
              Total Orders
            </p>

            {isLoading ? (
              <div className="mt-2 h-6 w-20 animate-pulse rounded bg-white" />
            ) : (
              <p className="mt-0.5 text-lg font-semibold tracking-[-0.02em] text-[#29231F]">
                {formatNumber(totalOrders)}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ========================= Content ========================= */}

      <div className="p-4 sm:p-5 lg:p-6">
        {/* Status List */}

        <div className="space-y-4">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-3"
              >
                <div className="h-9 w-9 animate-pulse rounded-xl bg-[#F8F5F0]" />

                <div className="min-w-0 flex-1">
                  <div className="h-3 w-24 animate-pulse rounded bg-[#F8F5F0]" />

                  <div className="mt-2 h-2 w-full animate-pulse rounded bg-[#F8F5F0]" />
                </div>
              </div>
            ))
          ) : statuses.length === 0 ? (
            <div className="rounded-xl bg-[#F8F5F0]/60 px-4 py-8 text-center">
              <p className="text-xs text-[#8A7D72]">
                No order status data available for this period.
              </p>
            </div>
          ) : (
            statuses.map((status) => {
              const Icon = status.icon;

              return (
                <div key={status.label} className="group">
                  {/* Top Row */}

                  <div className="flex items-center gap-3">
                    {/* Icon */}

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F8F5F0] text-[#6B3E1E] transition-colors duration-200 group-hover:bg-[#6B3E1E] group-hover:text-white">
                      <Icon
                        size={16}
                        strokeWidth={1.7}
                      />
                    </div>

                    {/* Label */}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#39312B]">
                            {status.label}
                          </p>

                          <p className="mt-0.5 truncate text-[9px] text-[#A0958C]">
                            {status.description}
                          </p>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="text-xs font-semibold text-[#29231F]">
                            {formatNumber(status.count)}
                          </p>

                          <p className="mt-0.5 text-[9px] text-[#A0958C]">
                            {formatPercentage(status.percentage)}
                          </p>
                        </div>
                      </div>

                      {/* Progress */}

                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#F8F5F0]">
                        <div
                          className="h-full rounded-full bg-[#6B3E1E] transition-all duration-500"
                          style={{
                            width: `${Math.min(
                              Math.max(status.percentage, 0),
                              100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* ========================= Bottom Stats ========================= */}

        <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#6B3E1E]/10 pt-5 sm:grid-cols-2">
          {/* Completion Rate */}

          <div className="rounded-xl border border-[#6B3E1E]/8 bg-[#FFF9F2] p-3.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-medium text-[#8A7D72]">
                  Completion Rate
                </p>

                {isLoading ? (
                  <div className="mt-2 h-7 w-20 animate-pulse rounded bg-white" />
                ) : (
                  <p className="mt-1 text-xl font-semibold tracking-[-0.02em] text-[#29231F]">
                    {formatPercentage(completionRate)}
                  </p>
                )}
              </div>

              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#6B3E1E]">
                <ArrowUpRight
                  size={15}
                  strokeWidth={1.8}
                />
              </span>
            </div>

            <div className="mt-3 flex items-center gap-1.5">
              {completionChange !== null && !isLoading ? (
                <>
                  <span
                    className={`text-[10px] font-semibold ${
                      completionChange >= 0
                        ? "text-[#6B3E1E]"
                        : "text-red-600"
                    }`}
                  >
                    {completionChange >= 0 ? "+" : "-"}
                    {Math.abs(completionChange).toFixed(1)}%
                  </span>

                  <span className="text-[10px] text-[#A0958C]">
                    vs previous period
                  </span>
                </>
              ) : (
                <span className="text-[10px] text-[#A0958C]">
                  No comparison available
                </span>
              )}
            </div>
          </div>

          {/* Cancellation Rate */}

          <div className="rounded-xl border border-[#6B3E1E]/8 bg-[#F8F5F0] p-3.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-medium text-[#8A7D72]">
                  Cancellation Rate
                </p>

                {isLoading ? (
                  <div className="mt-2 h-7 w-20 animate-pulse rounded bg-white" />
                ) : (
                  <p className="mt-1 text-xl font-semibold tracking-[-0.02em] text-[#29231F]">
                    {formatPercentage(cancellationRate)}
                  </p>
                )}
              </div>

              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#6B3E1E]">
                <ArrowDownRight
                  size={15}
                  strokeWidth={1.8}
                />
              </span>
            </div>

            <div className="mt-3 flex items-center gap-1.5">
              {cancellationChange !== null && !isLoading ? (
                <>
                  <span
                    className={`text-[10px] font-semibold ${
                      cancellationChange <= 0
                        ? "text-[#6B3E1E]"
                        : "text-red-600"
                    }`}
                  >
                    {cancellationChange >= 0 ? "+" : "-"}
                    {Math.abs(cancellationChange).toFixed(1)}%
                  </span>

                  <span className="text-[10px] text-[#A0958C]">
                    vs previous period
                  </span>
                </>
              ) : (
                <span className="text-[10px] text-[#A0958C]">
                  No comparison available
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
