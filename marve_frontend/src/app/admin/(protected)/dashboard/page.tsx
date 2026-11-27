"use client";

import { useState } from "react";
import { toast } from "sonner";

import AdminNavbar from "@/src/components/admin/AdminNavbar";

import DashboardWelcome from "@/src/components/admin/dashboard/DashboardWelcome";
import DashboardStats from "@/src/components/admin/dashboard/DashboardStats";
import DashboardSalesOverview from "@/src/components/admin/dashboard/DashboardSalesOverview";
import DashboardRecentOrders from "@/src/components/admin/dashboard/DashboardRecentOrders";
import DashboardTopProducts from "@/src/components/admin/dashboard/DashboardTopProducts";
import DashboardRecentReviews from "@/src/components/admin/dashboard/DashboardRecentReviews";

import OrderModal from "@/src/components/admin/order/OrderModal";

import useDashboard from "@/src/hooks/admin/useDashboard";
import useOrder from "@/src/hooks/admin/useOrder";

import type { DashboardRecentOrder } from "@/src/types/admin/dashboard.types";

/* ========================= Component ========================= */

export default function AdminDashboardPage() {
  const {
    stats,
    salesOverview,
    recentOrders,
    topProducts,
    recentReviews,

    period,
    isLoading,
    isRefreshing,

    changeSalesPeriod,
    refreshDashboard,
  } = useDashboard();

  const {
    selectedOrder,
    fetchOrderDetails,
    isFetchingDetails,
    clearSelectedOrder,
  } = useOrder();

  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [viewingOrderId, setViewingOrderId] = useState<string | null>(null);

  /* ========================= View Order ========================= */

  const handleViewOrder = async (order: DashboardRecentOrder) => {
    const uuid = order.uuid;

    if (!uuid) {
      toast.error("Order details cannot be opened because the order ID is missing.");
      return;
    }

    setViewingOrderId(uuid);

    try {
      await fetchOrderDetails(uuid);
      setIsOrderModalOpen(true);
    } catch {
      // fetchOrderDetails already handles and displays the error.
    } finally {
      setViewingOrderId(null);
    }
  };

  /* ========================= Close Order Modal ========================= */

  const handleCloseOrderModal = () => {
    setIsOrderModalOpen(false);
    clearSelectedOrder();
  };

  return (
    <main className="min-h-screen bg-[#F8F5F0]">
      <AdminNavbar />

      <div className="px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-[1600px] space-y-5 lg:space-y-6">
          {/* ========================= Welcome ========================= */}

          <DashboardWelcome />

          {/* ========================= Dashboard Stats ========================= */}

          <DashboardStats
            stats={stats}
            isLoading={isLoading}
          />

          {/* ========================= Sales Overview ========================= */}

          <DashboardSalesOverview
            salesOverview={salesOverview}
            period={period}
            onPeriodChange={changeSalesPeriod}
            isLoading={isLoading}
          />

          {/* ========================= Recent Orders & Top Products ========================= */}

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr]">
            <DashboardRecentOrders
              orders={recentOrders}
              isLoading={isLoading}
              onView={handleViewOrder}
              viewingOrderId={viewingOrderId}
            />

            <DashboardTopProducts
              products={topProducts}
              isLoading={isLoading}
            />
          </div>

          {/* ========================= Recent Reviews ========================= */}

          <DashboardRecentReviews
            reviews={recentReviews}
            isLoading={isLoading}
          />

          {/* ========================= Refresh Dashboard ========================= */}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => void refreshDashboard()}
              disabled={isRefreshing || isLoading}
              className="inline-flex items-center gap-2 rounded-lg border border-[#6B3E1E]/15 bg-white px-4 py-2 text-xs font-medium text-[#6B3E1E] transition-colors hover:bg-[#FBF4EA] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className={isRefreshing ? "animate-spin" : ""}>
                ↻
              </span>

              {isRefreshing ? "Refreshing..." : "Refresh Dashboard"}
            </button>
          </div>
        </div>
      </div>

      {/* ========================= Order Details Modal ========================= */}

      <OrderModal
        isOpen={isOrderModalOpen}
        order={selectedOrder}
        onClose={handleCloseOrderModal}
      />

      {/* Keep the loading state available while fetching details. */}

      {isFetchingDetails && (
        <span className="sr-only" role="status">
          Loading order details...
        </span>
      )}
    </main>
  );
}