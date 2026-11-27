
"use client";

import Image from "next/image";
import Link from "next/link";

import {
  ArrowRight,
  Crown,
  TrendingUp,
} from "lucide-react";

import type {
  DashboardTopProduct,
} from "@/src/types/admin/dashboard.types";

/* ========================= Props ========================= */

interface DashboardTopProductsProps {
  products: DashboardTopProduct[];
  isLoading?: boolean;
}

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

function getProductImage(product: DashboardTopProduct): string {
  return (
    product.image ||
    product.productImage ||
    "/assets/images/home/home_lifestyle.jpg"
  );
}

/* ========================= Loading Skeleton ========================= */

function ProductLoadingSkeleton() {
  return (
    <div className="divide-y divide-[#6B3E1E]/7">
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-3 px-5 py-4 sm:gap-4 sm:px-6"
        >
          <div className="hidden h-7 w-7 shrink-0 animate-pulse rounded-lg bg-[#F8F5F0] sm:block" />

          <div className="h-12 w-12 shrink-0 animate-pulse rounded-xl bg-[#F8F5F0] sm:h-14 sm:w-14" />

          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex justify-between gap-3">
              <div className="space-y-2">
                <div className="h-3 w-32 animate-pulse rounded bg-[#F8F5F0]" />
                <div className="h-2.5 w-20 animate-pulse rounded bg-[#F8F5F0]" />
              </div>

              <div className="h-3 w-16 animate-pulse rounded bg-[#F8F5F0]" />
            </div>

            <div className="h-1.5 w-full animate-pulse rounded-full bg-[#F8F5F0]" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ========================= Component ========================= */

export default function DashboardTopProducts({
  products,
  isLoading = false,
}: DashboardTopProductsProps) {
  const maxSold = Math.max(
    0,
    ...products.map((product) =>
      getSafeNumber(product.unitsSold)
    )
  );

  return (
    <section className="rounded-2xl border border-[#6B3E1E]/10 bg-white shadow-[0_8px_30px_rgba(41,35,31,0.04)]">
      {/* ========================= Header ========================= */}

      <div className="flex items-center justify-between gap-4 border-b border-[#6B3E1E]/10 px-5 py-5 sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-[#29231F]">
              Top Products
            </h2>

            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FBF4EA] text-[#A66A32]">
              <Crown
                size={13}
                strokeWidth={1.8}
              />
            </span>
          </div>

          <p className="mt-1 text-xs text-[#8A7D72]">
            Best-performing products by sales.
          </p>
        </div>

        <Link
          href="/admin/products"
          className="group inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#6B3E1E] transition-colors hover:text-[#A66A32]"
        >
          <span className="hidden sm:inline">
            View all
          </span>

          <ArrowRight
            size={15}
            strokeWidth={1.8}
            className="transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </Link>
      </div>

      {/* ========================= Products ========================= */}

      {isLoading ? (
        <ProductLoadingSkeleton />
      ) : products.length === 0 ? (
        /* ========================= Empty State ========================= */

        <div className="flex min-h-[220px] flex-col items-center justify-center gap-2 px-5 text-center">
          <Crown
            size={30}
            strokeWidth={1.5}
            className="text-[#C5B9AD]"
          />

          <p className="text-sm font-medium text-[#8A7D72]">
            No top products available
          </p>

          <p className="text-xs text-[#A0958C]">
            Product sales performance will appear here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#6B3E1E]/7">
            {products.map((product, index) => {
              const sold = getSafeNumber(product.unitsSold);
              const revenue = getSafeNumber(product.revenue);

              const progress =
                maxSold > 0
                  ? (sold / maxSold) * 100
                  : 0;

              const image = getProductImage(product);

            return (
              <div
                key={product.uuid || product.id || `top-product-${index}`}
                className="group px-5 py-4 transition-colors duration-200 hover:bg-[#FFF9F2]/50 sm:px-6"
              >
                <div className="flex items-center gap-3 sm:gap-4">
                  {/* Rank */}

                  <div className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F8F5F0] text-[10px] font-semibold text-[#8A7D72] sm:flex">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  {/* Product Image */}

                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#F8F5F0] sm:h-14 sm:w-14">
                    <Image
                      src={image}
                      alt={product.name || "Product"}
                      fill
                      sizes="56px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  {/* Product Info */}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-xs font-semibold text-[#29231F] sm:text-sm">
                          {product.name}
                        </h3>

                        <p className="mt-0.5 text-[10px] text-[#A0958C]">
                          {product.categoryName || "Uncategorized"}
                        </p>
                      </div>

                      {/* Revenue */}

                      <div className="shrink-0 text-right">
                        <p className="text-xs font-semibold text-[#29231F] sm:text-sm">
                          {formatCurrency(revenue)}
                        </p>

                        <p className="mt-0.5 text-[9px] text-[#A0958C]">
                          Revenue
                        </p>
                      </div>
                    </div>

                    {/* Sales Progress */}

                    <div className="mt-3 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F8F5F0]">
                        <div
                          className="h-full rounded-full bg-[#6B3E1E] transition-all duration-500"
                          style={{
                            width: `${progress}%`,
                          }}
                        />
                      </div>

                      <div className="flex shrink-0 items-center gap-1 text-[10px] font-medium text-[#6B3E1E]">
                        <TrendingUp
                          size={11}
                          strokeWidth={1.8}
                        />

                        <span>
                          {sold.toLocaleString("en-IN")} sold
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================= Footer ========================= */}

      <div className="border-t border-[#6B3E1E]/8 px-5 py-3.5 sm:px-6">
        <Link
          href="/admin/products"
          className="group flex items-center justify-center gap-2 text-xs font-medium text-[#6B3E1E] transition-colors hover:text-[#A66A32]"
        >
          <span>Manage all products</span>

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
