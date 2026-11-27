
"use client";

import AdminNavbar from "@/src/components/admin/AdminNavbar";

import AnalyticsHeader from "@/src/components/admin/analytics/AnalyticsHeader";
import AnalyticsFilters from "@/src/components/admin/analytics/AnalyticsFilters";
import AnalyticsStats from "@/src/components/admin/analytics/AnalyticsStats";
import AnalyticsSalesOverview from "@/src/components/admin/analytics/AnalyticsSalesOverview";
import AnalyticsOrdersOverview from "@/src/components/admin/analytics/AnalyticsOrdersOverview";
import AnalyticsCustomerInsights from "@/src/components/admin/analytics/AnalyticsCustomerInsights";
import AnalyticsProductPerformance from "@/src/components/admin/analytics/AnalyticsProductPerformance";
import AnalyticsCategoryPerformance from "@/src/components/admin/analytics/AnalyticsCategoryPerformance";
import AnalyticsFulfillment from "@/src/components/admin/analytics/AnalyticsFulfillment";

import useAnalytics from "@/src/hooks/admin/useAnalytics";

/* ========================= Page ========================= */

export default function AnalyticsPage() {
  const {
    // Analytics Data
    overview,
    salesOverview,
    ordersOverview,
    customerInsights,
    productPerformance,
    categoryPerformance,
    fulfillment,

    // Date Filters
    range,
    startDate,
    endDate,
    salesPeriod,

    // Loading States
    isLoading,
    isLoadingOverview,
    isLoadingSales,
    isLoadingOrders,
    isLoadingCustomers,
    isLoadingProducts,
    isLoadingCategories,
    isLoadingFulfillment,
    isExporting,

    // Filter Handlers
    setStartDate,
    setEndDate,
    changeDateRange,
    applyCustomDateRange,

    // Sales Handler
    changeSalesPeriod,

    // Actions
    exportAnalytics,
  } = useAnalytics();

  return (
    <main className="min-h-screen bg-[#F8F5F0]">
      {/* ========================= Navbar ========================= */}

      <AdminNavbar />

      {/* ========================= Main Content ========================= */}

      <div className="px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-[1600px] space-y-5 lg:space-y-6">
          {/* Page Header */}

          <AnalyticsHeader
            range={range}
            startDate={startDate}
            endDate={endDate}
            onExport={exportAnalytics}
            isExporting={isExporting}
          />

          {/* Date / Period Filters */}

          <AnalyticsFilters
            range={range}
            startDate={startDate}
            endDate={endDate}
            onRangeChange={changeDateRange}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
            onApplyCustomDateRange={applyCustomDateRange}
            isLoading={isLoading}
          />

          {/* Key Metrics */}

          <AnalyticsStats
            overview={overview}
            isLoading={isLoadingOverview}
          />

          {/* Sales */}

          <AnalyticsSalesOverview
            salesOverview={salesOverview}
            period={salesPeriod}
            onPeriodChange={changeSalesPeriod}
            isLoading={isLoadingSales}
          />

          {/* Orders */}

          <AnalyticsOrdersOverview
            ordersOverview={ordersOverview}
            isLoading={isLoadingOrders}
          />

          {/* Customers */}

          <AnalyticsCustomerInsights
            customerInsights={customerInsights}
            isLoading={isLoadingCustomers}
          />

          {/* Product Performance */}

          <AnalyticsProductPerformance
            productPerformance={productPerformance}
            isLoading={isLoadingProducts}
          />

          {/* Category Performance */}

          <AnalyticsCategoryPerformance
            categoryPerformance={categoryPerformance}
            isLoading={isLoadingCategories}
          />

          {/* Fulfillment */}

          <AnalyticsFulfillment
            fulfillment={fulfillment}
            isLoading={isLoadingFulfillment}
          />
        </div>
      </div>
    </main>
  );
}
