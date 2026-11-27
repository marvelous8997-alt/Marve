
"use client";

import {
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  Package,
  Star,
  TrendingUp,
  Loader2,
} from "lucide-react";

import type {
  AnalyticsProductPerformance as AnalyticsProductPerformanceType,
} from "@/src/types/admin/analytics.types";

/* ========================= Types ========================= */

interface AnalyticsProductPerformanceProps {
  productPerformance: AnalyticsProductPerformanceType | null;
  isLoading?: boolean;
}

interface ProductPerformanceItem {
  id: number | string;
  name: string;
  category: string;
  image: string | null;
  unitsSold: number;
  revenue: number;
  orders: number;
  rating: number | null;
  reviewCount: number;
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

function formatNumber(value: number) {
  return value.toLocaleString("en-IN");
}

function formatRating(value: number | null) {
  return value === null ? "—" : value.toFixed(1);
}

function getProductImage(image: string | null) {
  return image || "/assets/images/home/home_lifestyle.jpg";
}

/* ========================= Component ========================= */

export default function AnalyticsProductPerformance({
  productPerformance,
  isLoading = false,
}: AnalyticsProductPerformanceProps) {
  const response = productPerformance as
    | (AnalyticsProductPerformanceType & Record<string, unknown>)
    | null;

  const rawProducts = Array.isArray(response?.products)
    ? response.products
    : [];

  const products: ProductPerformanceItem[] = rawProducts.map(
    (product, index) => {
      const item = product as unknown as Record<string, unknown>;

      return {
        id: (item.id as number | string) ?? index,
        name: String(item.name ?? "Unnamed Product"),
        category: String(item.categoryName ?? "Uncategorized"),
        image:
          typeof item.image === "string"
            ? item.image
            : typeof item.productImage === "string"
              ? item.productImage
              : null,
        unitsSold: getNumber(item.unitsSold),
        revenue: getNumber(item.revenue),
        orders: getNumber(item.orders),
        rating: getOptionalNumber(item.rating),
        reviewCount: getNumber(item.reviewCount),
        growth: getOptionalNumber(item.growth),
      };
    },
  );

  const maxRevenue = Math.max(
    0,
    ...products.map((product) => product.revenue),
  );

  const totalRevenue = products.reduce(
    (sum, product) => sum + product.revenue,
    0,
  );

  const totalUnits = products.reduce(
    (sum, product) => sum + product.unitsSold,
    0,
  );

  const getRevenuePercentage = (revenue: number) => {
    if (maxRevenue <= 0) return 0;

    return Math.min((revenue / maxRevenue) * 100, 100);
  };

  const renderGrowth = (growth: number | null) => {
    if (growth === null) return "—";

    const GrowthIcon = growth >= 0 ? ArrowUpRight : ArrowDownRight;

    return (
      <span
        className={`inline-flex items-center justify-end gap-0.5 ${
          growth < 0 ? "text-red-600" : "text-[#6B3E1E]"
        }`}
      >
        <GrowthIcon size={9} />
        {Math.abs(growth).toFixed(1)}%
      </span>
    );
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-[#6B3E1E]/10 bg-white shadow-[0_4px_18px_rgba(41,35,31,0.035)]">
      {/* ========================= Header ========================= */}

      <div className="border-b border-[#6B3E1E]/10 px-4 py-4 sm:px-5 sm:py-5 lg:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F8F5F0] text-[#6B3E1E]">
                <TrendingUp size={14} strokeWidth={1.8} />
              </span>

              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A0958C]">
                Product Insights
              </span>
            </div>

            <h2 className="text-base font-semibold text-[#29231F] sm:text-lg">
              Product Performance
            </h2>

            <p className="mt-1 text-xs leading-5 text-[#8A7D72]">
              See which products are driving sales and
              customer demand.
            </p>
          </div>

          {/* Summary */}

          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-[#F8F5F0] px-3 py-2.5">
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#A0958C]">
                Revenue
              </p>

              <p className="mt-0.5 text-sm font-semibold text-[#29231F]">
                {formatCurrency(totalRevenue)}
              </p>
            </div>

            <div className="rounded-xl bg-[#F8F5F0] px-3 py-2.5">
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#A0958C]">
                Units Sold
              </p>

              <p className="mt-0.5 text-sm font-semibold text-[#29231F]">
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
      ) : products.length === 0 ? (
        <div className="flex min-h-[240px] flex-col items-center justify-center px-4 text-center">
          <Package
            size={30}
            strokeWidth={1.4}
            className="text-[#A0958C]"
          />

          <p className="mt-3 text-sm font-semibold text-[#39312B]">
            No product performance data
          </p>

          <p className="mt-1 text-xs text-[#8A7D72]">
            Product sales information will appear here once orders are available.
          </p>
        </div>
      ) : (
        <>
          {/* ========================= Desktop Table ========================= */}

          <div className="hidden md:block">
            {/* Table Header */}

            <div className="grid grid-cols-[minmax(240px,1.7fr)_0.8fr_0.8fr_0.8fr_0.9fr] items-center gap-4 border-b border-[#6B3E1E]/8 bg-[#F8F5F0]/50 px-5 py-3 lg:px-6">
              <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#A0958C]">
                Product
              </span>

              <span className="text-right text-[9px] font-semibold uppercase tracking-[0.12em] text-[#A0958C]">
                Units Sold
              </span>

              <span className="text-right text-[9px] font-semibold uppercase tracking-[0.12em] text-[#A0958C]">
                Orders
              </span>

              <span className="text-right text-[9px] font-semibold uppercase tracking-[0.12em] text-[#A0958C]">
                Rating
              </span>

              <span className="text-right text-[9px] font-semibold uppercase tracking-[0.12em] text-[#A0958C]">
                Revenue
              </span>
            </div>

            {/* Table Rows */}

            <div>
              {products.map((product, index) => {
                const revenuePercentage = getRevenuePercentage(
                  product.revenue,
                );

                return (
                  <div
                    key={product.id}
                    className={`group grid grid-cols-[minmax(240px,1.7fr)_0.8fr_0.8fr_0.8fr_0.9fr] items-center gap-4 px-5 py-4 transition-colors duration-200 hover:bg-[#FFF9F2] lg:px-6 ${
                      index !== products.length - 1
                        ? "border-b border-[#6B3E1E]/8"
                        : ""
                    }`}
                  >
                    {/* Product */}

                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F8F5F0] text-[9px] font-semibold text-[#6B3E1E]">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[#F8F5F0]">
                        <img
                          src={getProductImage(product.image)}
                          alt={product.name}
                          className="h-full w-full object-cover"
                          onError={(event) => {
                            event.currentTarget.src =
                              "/assets/images/home/home_lifestyle.jpg";
                          }}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[#39312B]">
                          {product.name}
                        </p>

                        <div className="mt-1 flex items-center gap-2">
                          <span className="text-[9px] text-[#A0958C]">
                            {product.category}
                          </span>

                          <span className="h-1 w-1 rounded-full bg-[#CFC5BC]" />

                          <span className="flex items-center gap-0.5 text-[9px] text-[#8A7D72]">
                            <Star
                              size={9}
                              fill="currentColor"
                              strokeWidth={1.5}
                            />
                            {formatRating(product.rating)}
                          </span>
                        </div>

                        <div className="mt-2 h-1 w-full max-w-[180px] overflow-hidden rounded-full bg-[#F8F5F0]">
                          <div
                            className="h-full rounded-full bg-[#6B3E1E] transition-all duration-500"
                            style={{
                              width: `${revenuePercentage}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Units */}

                    <div className="text-right">
                      <p className="text-xs font-semibold text-[#29231F]">
                        {formatNumber(product.unitsSold)}
                      </p>

                      <p className="mt-0.5 text-[9px] text-[#A0958C]">
                        units
                      </p>
                    </div>

                    {/* Orders */}

                    <div className="text-right">
                      <p className="text-xs font-semibold text-[#29231F]">
                        {formatNumber(product.orders)}
                      </p>

                      <p className="mt-0.5 text-[9px] text-[#A0958C]">
                        orders
                      </p>
                    </div>

                    {/* Rating */}

                    <div className="text-right">
                      {product.rating !== null ? (
                        <div className="flex items-center justify-end gap-1">
                          <Star
                            size={11}
                            fill="currentColor"
                            className="text-[#C98A50]"
                            strokeWidth={1.5}
                          />

                          <span className="text-xs font-semibold text-[#29231F]">
                            {formatRating(product.rating)}
                          </span>
                        </div>
                      ) : (
                        <p className="text-xs font-semibold text-[#29231F]">
                          —
                        </p>
                      )}

                      <p className="mt-0.5 text-[9px] text-[#A0958C]">
                        {formatNumber(product.reviewCount)} reviews
                      </p>
                    </div>

                    {/* Revenue */}

                    <div className="text-right">
                      <p className="text-xs font-semibold text-[#29231F]">
                        {formatCurrency(product.revenue)}
                      </p>

                      <p className="mt-0.5 text-[9px] font-semibold">
                        {renderGrowth(product.growth)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ========================= Mobile Cards ========================= */}

          <div className="divide-y divide-[#6B3E1E]/8 md:hidden">
            {products.map((product, index) => {
              const revenuePercentage = getRevenuePercentage(
                product.revenue,
              );

              return (
                <div
                  key={product.id}
                  className="p-4 transition-colors duration-200 active:bg-[#FFF9F2]"
                >
                  {/* Top */}

                  <div className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F8F5F0] text-[9px] font-semibold text-[#6B3E1E]">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#F8F5F0]">
                      <img
                        src={getProductImage(product.image)}
                        alt={product.name}
                        className="h-full w-full object-cover"
                        onError={(event) => {
                          event.currentTarget.src =
                            "/assets/images/home/home_lifestyle.jpg";
                        }}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#39312B]">
                            {product.name}
                          </p>

                          <p className="mt-1 text-[9px] text-[#A0958C]">
                            {product.category}
                          </p>
                        </div>

                        {product.growth !== null && (
                          <span
                            className={`flex shrink-0 items-center gap-0.5 rounded-full bg-[#F8F5F0] px-2 py-1 text-[9px] font-semibold ${
                              product.growth < 0
                                ? "text-red-600"
                                : "text-[#6B3E1E]"
                            }`}
                          >
                            {renderGrowth(product.growth)}
                          </span>
                        )}
                      </div>

                      {/* Revenue */}

                      <div className="mt-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] text-[#A0958C]">
                            Revenue
                          </span>

                          <span className="text-xs font-semibold text-[#29231F]">
                            {formatCurrency(product.revenue)}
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
                      </div>
                    </div>
                  </div>

                  {/* Bottom Stats */}

                  <div className="mt-4 grid grid-cols-3 gap-2 pl-9">
                    <div className="rounded-lg bg-[#F8F5F0] px-2.5 py-2">
                      <p className="text-[8px] text-[#A0958C]">
                        Units
                      </p>

                      <p className="mt-0.5 text-[11px] font-semibold text-[#29231F]">
                        {formatNumber(product.unitsSold)}
                      </p>
                    </div>

                    <div className="rounded-lg bg-[#F8F5F0] px-2.5 py-2">
                      <p className="text-[8px] text-[#A0958C]">
                        Orders
                      </p>

                      <p className="mt-0.5 text-[11px] font-semibold text-[#29231F]">
                        {formatNumber(product.orders)}
                      </p>
                    </div>

                    <div className="rounded-lg bg-[#F8F5F0] px-2.5 py-2">
                      <p className="text-[8px] text-[#A0958C]">
                        Rating
                      </p>

                      <p className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-[#29231F]">
                        {product.rating !== null ? (
                          <>
                            <Star
                              size={9}
                              fill="currentColor"
                              className="text-[#C98A50]"
                            />
                            {formatRating(product.rating)}
                          </>
                        ) : (
                          "—"
                        )}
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
        <div className="group flex w-full items-center justify-center gap-1.5 text-[10px] font-semibold text-[#6B3E1E]">
          Top {products.length} products by revenue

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
