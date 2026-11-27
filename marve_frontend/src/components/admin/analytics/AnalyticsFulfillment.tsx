
"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  PackageCheck,
  Timer,
  Truck,
  XCircle,
} from "lucide-react";

import type {
  AnalyticsFulfillment as AnalyticsFulfillmentType,
} from "@/src/types/admin/analytics.types";

/* ========================= Types ========================= */

interface FulfillmentStatusConfig {
  label: string;
  icon: typeof CheckCircle2;
  description: string;
  keys: string[];
}

interface FulfillmentMetric {
  label: string;
  value: string;
  change: number | null;
  comparison: string;
  icon: typeof Timer;
  isCancellation?: boolean;
}

/* ========================= Constants ========================= */

const STATUS_CONFIG: FulfillmentStatusConfig[] = [
  {
    label: "Delivered",
    icon: CheckCircle2,
    description: "Orders successfully delivered",
    keys: ["DELIVERED"],
  },
  {
    label: "Shipped",
    icon: Truck,
    description: "Orders currently in transit",
    keys: [
      "SHIPPED",
      "PICKED_UP",
      "IN_TRANSIT",
      "OUT_FOR_DELIVERY",
    ],
  },
  {
    label: "Processing",
    icon: PackageCheck,
    description: "Orders being prepared",
    keys: ["PROCESSING", "CONFIRMED"],
  },
  {
    label: "Pending",
    icon: Clock3,
    description: "Orders awaiting confirmation",
    keys: ["PENDING", "PENDING_PAYMENT"],
  },
  {
    label: "Cancelled",
    icon: XCircle,
    description: "Orders cancelled",
    keys: ["CANCELLED"],
  },
];

/* ========================= Helpers ========================= */

function formatNumber(value: number) {
  return value.toLocaleString("en-IN");
}

function formatPercentage(value: number | null | undefined) {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value))
  ) {
    return "—";
  }

  return `${Number(value).toFixed(1)}%`;
}

function formatDays(value: number | null | undefined) {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value))
  ) {
    return "—";
  }

  return `${Number(value).toFixed(1)} days`;
}

function getValidNumber(value: unknown): number {
  const parsed = Number(value);

  return Number.isFinite(parsed) && parsed >= 0
    ? parsed
    : 0;
}

function getStatusCount(
  statuses: AnalyticsFulfillmentType["statuses"],
  keys: string[],
): number {
  if (!Array.isArray(statuses)) return 0;

  return statuses.reduce((total, status) => {
    const statusKey = String(
      status.status ?? status.label ?? "",
    ).toUpperCase();

    return keys.includes(statusKey)
      ? total + getValidNumber(status.count)
      : total;
  }, 0);
}

function getPercentage(
  count: number,
  total: number,
): number {
  if (!total) return 0;

  return Math.min(
    100,
    Math.max(0, (count / total) * 100),
  );
}

/* ========================= Component ========================= */

interface AnalyticsFulfillmentProps {
  fulfillment: AnalyticsFulfillmentType | null;
  isLoading?: boolean;
}

export default function AnalyticsFulfillment({
  fulfillment,
  isLoading = false,
}: AnalyticsFulfillmentProps) {
  const statuses = fulfillment?.statuses ?? [];

  const totalOrders = getValidNumber(
    statuses.reduce(
      (sum, status) =>
        sum + getValidNumber(status.count),
      0,
    ),
  );

  const fulfillmentStatuses = STATUS_CONFIG.map(
    (config) => {
      const count = getStatusCount(
        statuses,
        config.keys,
      );

      return {
        ...config,
        count,
        percentage: getPercentage(
          count,
          totalOrders,
        ),
      };
    },
  );

  const deliveredOrders = getValidNumber(
    fulfillment?.deliveredOrders ??
      getStatusCount(statuses, ["DELIVERED"]),
  );

  const cancelledOrders = getValidNumber(
    fulfillment?.cancelledOrders ??
      getStatusCount(statuses, ["CANCELLED"]),
  );

  const deliveryRate =
    fulfillment?.deliveryRate !== null &&
    fulfillment?.deliveryRate !== undefined
      ? getValidNumber(fulfillment.deliveryRate)
      : getPercentage(deliveredOrders, totalOrders);

  const cancellationRate =
    fulfillment?.cancellationRate !== null &&
    fulfillment?.cancellationRate !== undefined
      ? getValidNumber(fulfillment.cancellationRate)
      : getPercentage(cancelledOrders, totalOrders);

  const processingTime =
    fulfillment?.averageProcessingTime;

  const deliveryTime =
    fulfillment?.averageDeliveryTime;

  const fulfillmentMetrics: FulfillmentMetric[] = [
    {
      label: "Avg. Processing Time",
      value: formatDays(processingTime?.value),
      change: processingTime?.change ?? null,
      comparison: "vs previous period",
      icon: Timer,
    },
    {
      label: "Avg. Delivery Time",
      value: formatDays(deliveryTime?.value),
      change: deliveryTime?.change ?? null,
      comparison: "vs previous period",
      icon: Truck,
    },
    {
      label: "Cancellation Rate",
      value: formatPercentage(cancellationRate),
      change: null,
      comparison: "For selected period",
      icon: XCircle,
      isCancellation: true,
    },
  ];

  const totalFulfillmentTime =
    fulfillment?.totalFulfillmentTime;

  const hasFulfillmentTime =
    totalFulfillmentTime !== null &&
    totalFulfillmentTime !== undefined &&
    Number.isFinite(Number(totalFulfillmentTime));

  const renderChange = (
    change: number | null,
    isCancellation = false,
  ) => {
    if (change === null || !Number.isFinite(change)) {
      return (
        <span className="text-[9px] text-[#A0958C]">
          —
        </span>
      );
    }

    const isPositive =
      isCancellation ? change < 0 : change > 0;

    return (
      <span className="flex items-center gap-0.5 rounded-full bg-white px-2 py-1 text-[9px] font-semibold text-[#6B3E1E]">
        {isPositive ? (
          <ArrowUpRight size={10} strokeWidth={1.8} />
        ) : (
          <ArrowDownRight size={10} strokeWidth={1.8} />
        )}

        {Math.abs(change).toFixed(1)}%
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
                <Truck size={14} strokeWidth={1.8} />
              </span>

              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A0958C]">
                Fulfillment
              </span>
            </div>

            <h2 className="text-base font-semibold text-[#29231F] sm:text-lg">
              Fulfillment Overview
            </h2>

            <p className="mt-1 max-w-2xl text-xs leading-5 text-[#8A7D72]">
              Monitor delivery progress and understand
              your store&apos;s fulfillment performance.
            </p>
          </div>

          {/* Delivery Rate */}

          <div className="shrink-0 rounded-xl bg-[#F8F5F0] px-3.5 py-2.5 sm:text-right">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#A0958C]">
              Delivery Rate
            </p>

            <div className="mt-0.5 flex items-center gap-1.5 sm:justify-end">
              <p className="text-lg font-semibold tracking-[-0.02em] text-[#29231F]">
                {formatPercentage(deliveryRate)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ========================= Content ========================= */}

      <div className="p-4 sm:p-5 lg:p-6">
        {isLoading ? (
          <div className="flex min-h-[260px] items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#6B3E1E]/20 border-t-[#6B3E1E]" />
          </div>
        ) : (
          <>
            {/* ========================= Operational Metrics ========================= */}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {fulfillmentMetrics.map((metric) => {
                const Icon = metric.icon;

                return (
                  <div
                    key={metric.label}
                    className="rounded-xl border border-[#6B3E1E]/8 bg-[#F8F5F0] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#6B3E1E]">
                        <Icon size={16} strokeWidth={1.7} />
                      </div>

                      {renderChange(
                        metric.change,
                        metric.isCancellation,
                      )}
                    </div>

                    <div className="mt-4">
                      <p className="text-[10px] font-medium text-[#8A7D72]">
                        {metric.label}
                      </p>

                      <p className="mt-1 text-xl font-semibold tracking-[-0.02em] text-[#29231F]">
                        {metric.value}
                      </p>

                      <p className="mt-1 text-[9px] text-[#A0958C]">
                        {metric.comparison}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ========================= Fulfillment Status ========================= */}

            <div className="mt-6 border-t border-[#6B3E1E]/10 pt-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#39312B]">
                    Fulfillment Status
                  </h3>

                  <p className="mt-1 text-[10px] text-[#A0958C]">
                    Current order distribution
                  </p>
                </div>

                <span className="text-[10px] font-medium text-[#8A7D72]">
                  {formatNumber(totalOrders)} orders
                </span>
              </div>

              {/* Status List */}

              <div className="mt-5 space-y-4">
                {fulfillmentStatuses.map((status) => {
                  const Icon = status.icon;

                  return (
                    <div
                      key={status.label}
                      className="group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F8F5F0] text-[#6B3E1E] transition-colors duration-200 group-hover:bg-[#6B3E1E] group-hover:text-white">
                          <Icon size={16} strokeWidth={1.7} />
                        </div>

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
                                {status.percentage.toFixed(1)}%
                              </p>
                            </div>
                          </div>

                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#F8F5F0]">
                            <div
                              className="h-full rounded-full bg-[#6B3E1E] transition-all duration-500"
                              style={{
                                width: `${status.percentage}%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ========================= Bottom Summary ========================= */}

            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#6B3E1E]/10 pt-5 sm:grid-cols-2">
              {/* Delivery Performance */}

              <div className="rounded-xl border border-[#6B3E1E]/8 bg-[#FFF9F2] p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#6B3E1E]">
                    <CheckCircle2 size={17} strokeWidth={1.7} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#A0958C]">
                      Delivery Performance
                    </p>

                    <p className="mt-1 text-lg font-semibold text-[#29231F]">
                      {formatPercentage(deliveryRate)}
                    </p>

                    <p className="mt-1 text-[9px] leading-4 text-[#8A7D72]">
                      Orders successfully completed and
                      delivered to customers.
                    </p>
                  </div>
                </div>

                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-[#6B3E1E]"
                    style={{
                      width: `${Math.min(100, deliveryRate)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Cancellation Performance */}

              <div className="rounded-xl border border-[#6B3E1E]/8 bg-[#F8F5F0] p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#6B3E1E]">
                    <XCircle size={17} strokeWidth={1.7} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#A0958C]">
                      Cancellation Rate
                    </p>

                    <p className="mt-1 text-lg font-semibold text-[#29231F]">
                      {formatPercentage(cancellationRate)}
                    </p>

                    <p className="mt-1 text-[9px] leading-4 text-[#8A7D72]">
                      Percentage of orders cancelled during
                      the selected reporting period.
                    </p>
                  </div>
                </div>

                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-[#C98A50]"
                    style={{
                      width: `${Math.min(100, cancellationRate)}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* ========================= Insight ========================= */}

            <div className="mt-5 flex flex-col gap-2 rounded-xl border border-[#6B3E1E]/8 bg-[#F8F5F0] px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Timer
                  size={14}
                  strokeWidth={1.7}
                  className="shrink-0 text-[#6B3E1E]"
                />

                <p className="text-[10px] leading-5 text-[#665B53]">
                  Average processing time:{" "}
                  {formatDays(processingTime?.value)}.
                  {" "}Average delivery time:{" "}
                  {formatDays(deliveryTime?.value)}.
                </p>
              </div>

              <span className="shrink-0 text-[10px] font-semibold text-[#6B3E1E]">
                {hasFulfillmentTime
                  ? `${Number(totalFulfillmentTime).toFixed(1)} days total`
                  : "—"}
              </span>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
