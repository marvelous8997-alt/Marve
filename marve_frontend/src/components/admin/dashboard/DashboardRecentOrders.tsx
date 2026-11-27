"use client";

import Link from "next/link";

import {
  ArrowRight,
  ChevronRight,
  Clock3,
  Loader2,
  PackageCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";

import type {
  DashboardRecentOrder,
} from "@/src/types/admin/dashboard.types";

/* ========================= Props ========================= */

interface DashboardRecentOrdersProps {
  orders: DashboardRecentOrder[];
  isLoading?: boolean;
  onView: (order: DashboardRecentOrder) => void;
  viewingOrderId?: string | null;
}

/* ========================= Types ========================= */

type OrderStatusConfig = {
  label: string;
  className: string;
  icon: React.ElementType;
};

/* ========================= Helpers ========================= */

function getSafeNumber(value: unknown): number {
  const number = Number(value);

  return Number.isFinite(number) ? number : 0;
}

function formatCurrency(value: number): string {
  return `₹${value.toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;
}

function formatDate(value: string): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name: string): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2);

  return initials.toUpperCase() || "NA";
}

function getOrderIdentifier(order: DashboardRecentOrder): string {
  return order.uuid || String(order.id);
}

/* ========================= Status Config ========================= */

function getStatusConfig(status: string): OrderStatusConfig {
  switch (status) {
    case "DELIVERED":
      return {
        label: "Delivered",
        className: "bg-[#F1F7F2] text-[#4F7A58]",
        icon: PackageCheck,
      };

    case "SHIPPED":
    case "OUT_FOR_DELIVERY":
      return {
        label:
          status === "SHIPPED"
            ? "Shipped"
            : "Out for delivery",
        className: "bg-[#F5F1EB] text-[#8A623E]",
        icon: Truck,
      };

    case "PROCESSING":
    case "CONFIRMED":
      return {
        label:
          status === "PROCESSING"
            ? "Processing"
            : "Confirmed",
        className: "bg-[#FBF4EA] text-[#A66A32]",
        icon: Clock3,
      };

    case "PENDING_PAYMENT":
      return {
        label: "Pending payment",
        className: "bg-[#F8F5F0] text-[#8A7D72]",
        icon: Clock3,
      };

    case "RETURN_REQUESTED":
      return {
        label: "Return requested",
        className: "bg-[#FBF4EA] text-[#A66A32]",
        icon: Clock3,
      };

    case "RETURNED":
      return {
        label: "Returned",
        className: "bg-[#F5F1EB] text-[#8A623E]",
        icon: PackageCheck,
      };

    case "CANCELLED":
      return {
        label: "Cancelled",
        className: "bg-[#FBF3ED] text-[#A66A32]",
        icon: Clock3,
      };

    default:
      return {
        label: status
          ? status
              .replace(/_/g, " ")
              .toLowerCase()
              .replace(/\b\w/g, (char) => char.toUpperCase())
          : "Unknown",
        className: "bg-[#F8F5F0] text-[#8A7D72]",
        icon: Clock3,
      };
  }
}

/* ========================= Loading Skeleton ========================= */

function OrderLoadingSkeleton() {
  return (
    <div className="divide-y divide-[#6B3E1E]/8">
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 px-6 py-5"
        >
          <div className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-[#F8F5F0]" />

          <div className="flex-1 space-y-2">
            <div className="h-3 w-28 animate-pulse rounded bg-[#F8F5F0]" />
            <div className="h-2.5 w-36 animate-pulse rounded bg-[#F8F5F0]" />
          </div>

          <div className="hidden h-3 w-20 animate-pulse rounded bg-[#F8F5F0] md:block" />

          <div className="hidden h-3 w-14 animate-pulse rounded bg-[#F8F5F0] md:block" />

          <div className="h-3 w-16 animate-pulse rounded bg-[#F8F5F0]" />
        </div>
      ))}
    </div>
  );
}

/* ========================= Component ========================= */

export default function DashboardRecentOrders({
  orders,
  isLoading = false,
  onView,
  viewingOrderId = null,
}: DashboardRecentOrdersProps) {
  return (
    <section className="rounded-2xl border border-[#6B3E1E]/10 bg-white shadow-[0_8px_30px_rgba(41,35,31,0.04)]">
      {/* ========================= Header ========================= */}

      <div className="flex items-center justify-between gap-4 border-b border-[#6B3E1E]/10 px-5 py-5 sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-[#29231F]">
              Recent Orders
            </h2>

            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F8F5F0] text-[#6B3E1E]">
              <ShoppingBag size={13} strokeWidth={1.8} />
            </span>
          </div>

          <p className="mt-1 text-xs text-[#8A7D72]">
            Latest orders placed by your customers.
          </p>
        </div>

        <Link
          href="/admin/orders"
          className="group inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#6B3E1E] transition-colors hover:text-[#A66A32]"
        >
          <span className="hidden sm:inline">View all</span>

          <ArrowRight
            size={15}
            strokeWidth={1.8}
            className="transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </Link>
      </div>

      {/* ========================= Loading ========================= */}

      {isLoading ? (
        <OrderLoadingSkeleton />
      ) : orders.length === 0 ? (
        /* ========================= Empty State ========================= */

        <div className="flex min-h-[220px] flex-col items-center justify-center gap-2 px-5 text-center">
          <ShoppingBag
            size={30}
            strokeWidth={1.5}
            className="text-[#C5B9AD]"
          />

          <p className="text-sm font-medium text-[#8A7D72]">
            No recent orders found
          </p>

          <p className="text-xs text-[#A0958C]">
            New customer orders will appear here.
          </p>
        </div>
      ) : (
        <>
          {/* ========================= Desktop Table ========================= */}

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[720px]">
              <thead>
                <tr className="border-b border-[#6B3E1E]/8 bg-[#FFF9F2]/60">
                  <th className="px-6 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A0958C]">
                    Order
                  </th>

                  <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A0958C]">
                    Customer
                  </th>

                  <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A0958C]">
                    Date
                  </th>

                  <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A0958C]">
                    Items
                  </th>

                  <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A0958C]">
                    Amount
                  </th>

                  <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A0958C]">
                    Status
                  </th>

                  <th className="w-12 px-4 py-3" />
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => {
                  const status = getStatusConfig(order.orderStatus);
                  const StatusIcon = status.icon;

                  const customerName =
                    order.customerName || "Unknown Customer";

                  const itemCount = getSafeNumber(order.itemCount);

                  const isViewing =
                    viewingOrderId === getOrderIdentifier(order);

                  return (
                    <tr
                      key={getOrderIdentifier(order)}
                      className="group border-b border-[#6B3E1E]/6 transition-colors last:border-b-0 hover:bg-[#FFF9F2]/60"
                    >
                      {/* Order */}

                      <td className="px-6 py-4">
                        <span className="text-xs font-semibold text-[#6B3E1E]">
                          {order.orderNumber}
                        </span>
                      </td>

                      {/* Customer */}

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F8F5F0] text-[10px] font-semibold text-[#6B3E1E]">
                            {getInitials(customerName)}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[#29231F]">
                              {customerName}
                            </p>

                            <p className="mt-0.5 truncate text-[10px] text-[#A0958C]">
                              {order.customerEmail || "—"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Date */}

                      <td className="px-4 py-4 text-xs text-[#665B53]">
                        {formatDate(order.createdAt)}
                      </td>

                      {/* Items */}

                      <td className="px-4 py-4 text-xs text-[#665B53]">
                        {itemCount} {itemCount === 1 ? "item" : "items"}
                      </td>

                      {/* Amount */}

                      <td className="px-4 py-4 text-xs font-semibold text-[#29231F]">
                        {formatCurrency(getSafeNumber(order.totalAmount))}
                      </td>

                      {/* Status */}

                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-semibold ${status.className}`}
                        >
                          <StatusIcon size={11} strokeWidth={1.9} />
                          {status.label}
                        </span>
                      </td>

                      {/* View Order Action */}

                      <td className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() => onView(order)}
                          disabled={Boolean(viewingOrderId)}
                          aria-label={`View ${order.orderNumber}`}
                          title="View order details"
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#A0958C] transition-colors hover:bg-[#F8F5F0] hover:text-[#6B3E1E] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isViewing ? (
                            <Loader2
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <ChevronRight
                              size={16}
                              strokeWidth={1.7}
                            />
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* ========================= Mobile Orders ========================= */}

          <div className="divide-y divide-[#6B3E1E]/8 md:hidden">
            {orders.map((order) => {
              const status = getStatusConfig(order.orderStatus);
              const StatusIcon = status.icon;

              const customerName =
                order.customerName || "Unknown Customer";

              const itemCount = getSafeNumber(order.itemCount);

              const isViewing =
                viewingOrderId === getOrderIdentifier(order);

              return (
                <button
                  key={getOrderIdentifier(order)}
                  type="button"
                  onClick={() => onView(order)}
                  disabled={Boolean(viewingOrderId)}
                  className="block w-full px-5 py-4 text-left transition-colors hover:bg-[#FFF9F2]/60 disabled:cursor-not-allowed"
                >
                  <div className="flex items-start gap-3">
                    {/* Avatar */}

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F8F5F0] text-[10px] font-semibold text-[#6B3E1E]">
                      {getInitials(customerName)}
                    </div>

                    {/* Main Content */}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#29231F]">
                            {customerName}
                          </p>

                          <p className="mt-0.5 text-[10px] text-[#8A7D72]">
                            {order.orderNumber} · {formatDate(order.createdAt)}
                          </p>

                          <p className="mt-0.5 truncate text-[10px] text-[#A0958C]">
                            {order.customerEmail || "—"}
                          </p>
                        </div>

                        <span className="shrink-0 text-xs font-semibold text-[#29231F]">
                          {formatCurrency(getSafeNumber(order.totalAmount))}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] text-[#A0958C]">
                            {itemCount} {itemCount === 1 ? "item" : "items"}
                          </span>

                          <span className="h-1 w-1 rounded-full bg-[#C8BDB4]" />

                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[9px] font-semibold ${status.className}`}
                          >
                            <StatusIcon size={10} strokeWidth={1.9} />
                            {status.label}
                          </span>
                        </div>

                        {isViewing ? (
                          <Loader2
                            size={15}
                            className="shrink-0 animate-spin text-[#6B3E1E]"
                          />
                        ) : (
                          <ChevronRight
                            size={15}
                            strokeWidth={1.7}
                            className="shrink-0 text-[#A0958C]"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* ========================= Footer ========================= */}

      <div className="border-t border-[#6B3E1E]/8 px-5 py-3.5 sm:px-6">
        <Link
          href="/admin/orders"
          className="group flex items-center justify-center gap-2 text-xs font-medium text-[#6B3E1E] transition-colors hover:text-[#A66A32]"
        >
          <span>View all orders</span>

          <ArrowRight
            size={14}
            strokeWidth={1.8}
            className="transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </section>
  );
}