
"use client";

import Link from "next/link";

import {
  ArrowRight,
  MessageSquareQuote,
  Star,
} from "lucide-react";

import type {
  DashboardRecentReview,
} from "@/src/types/admin/dashboard.types";

/* ========================= Props ========================= */

interface DashboardRecentReviewsProps {
  reviews: DashboardRecentReview[];
  isLoading?: boolean;
}

/* ========================= Helpers ========================= */

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatReviewDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getSafeRating(rating: number): number {
  const value = Number(rating);

  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.min(5, Math.max(0, value));
}

/* ========================= Loading Skeleton ========================= */

function ReviewLoadingSkeleton() {
  return (
    <div className="divide-y divide-[#6B3E1E]/7">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="flex gap-3.5 px-5 py-5 sm:px-6"
        >
          <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-[#F8F5F0]" />

          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex justify-between gap-3">
              <div className="space-y-2">
                <div className="h-3 w-28 animate-pulse rounded bg-[#F8F5F0]" />
                <div className="h-2.5 w-36 animate-pulse rounded bg-[#F8F5F0]" />
              </div>

              <div className="h-6 w-12 animate-pulse rounded-full bg-[#F8F5F0]" />
            </div>

            <div className="h-3 w-24 animate-pulse rounded bg-[#F8F5F0]" />

            <div className="space-y-2">
              <div className="h-2.5 w-full animate-pulse rounded bg-[#F8F5F0]" />
              <div className="h-2.5 w-3/4 animate-pulse rounded bg-[#F8F5F0]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ========================= Component ========================= */

export default function DashboardRecentReviews({
  reviews,
  isLoading = false,
}: DashboardRecentReviewsProps) {
  return (
    <section className="rounded-2xl border border-[#6B3E1E]/10 bg-white shadow-[0_8px_30px_rgba(41,35,31,0.04)]">
      {/* ========================= Header ========================= */}

      <div className="flex items-center justify-between gap-4 border-b border-[#6B3E1E]/10 px-5 py-5 sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-[#29231F]">
              Recent Reviews
            </h2>

            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F8F5F0] text-[#6B3E1E]">
              <MessageSquareQuote
                size={13}
                strokeWidth={1.8}
              />
            </span>
          </div>

          <p className="mt-1 text-xs text-[#8A7D72]">
            Latest customer product reviews.
          </p>
        </div>

        <Link
          href="/admin/reviews"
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

      {/* ========================= Reviews ========================= */}

      {isLoading ? (
        <ReviewLoadingSkeleton />
      ) : reviews.length > 0 ? (
        <div className="divide-y divide-[#6B3E1E]/7">
          {reviews.map((review) => {
            const customerName =
              review.user?.name?.trim() || "Customer";

            const rating = getSafeRating(review.rating);

            const productName =
              review.product?.name || "Product";

            return (
              <article
                key={review.uuid || review.id}
                className="px-5 py-5 transition-colors duration-200 hover:bg-[#FFF9F2]/50 sm:px-6"
              >
                <div className="flex gap-3.5">

                  {/* Avatar */}

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F8F5F0] text-[10px] font-semibold text-[#6B3E1E]">
                    {getInitials(customerName)}
                  </div>

                  {/* Content */}

                  <div className="min-w-0 flex-1">
                    {/* Name + Rating */}

                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="truncate text-xs font-semibold text-[#29231F]">
                            {customerName}
                          </h3>

                         
                        </div>

                        <p className="mt-1 truncate text-[10px] text-[#A0958C]">
                          {productName}
                        </p>
                      </div>

                      {/* Rating Badge */}

                      <div className="flex shrink-0 items-center gap-1 self-start rounded-full bg-[#FBF4EA] px-2 py-1">
                        <Star
                          size={11}
                          strokeWidth={1.7}
                          fill="currentColor"
                          className="text-[#C98A50]"
                        />

                        <span className="text-[10px] font-semibold text-[#8A623E]">
                          {rating.toFixed(1)}
                        </span>
                      </div>
                    </div>

                    {/* Stars */}

                    <div
                      className="mt-2 flex items-center gap-0.5"
                      aria-label={`${rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star
                          key={index}
                          size={12}
                          strokeWidth={1.6}
                          fill={
                            index < rating
                              ? "currentColor"
                              : "none"
                          }
                          className={
                            index < rating
                              ? "text-[#C98A50]"
                              : "text-[#D8CEC5]"
                          }
                        />
                      ))}
                    </div>

                    {/* Review Title */}

                    {review.title && (
                      <p className="mt-2 text-xs font-semibold text-[#29231F]">
                        {review.title}
                      </p>
                    )}

                    {/* Review Comment */}

                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#665B53]">
                      {review.comment || "No review comment provided."}
                    </p>

                    {/* Date */}

                    <p className="mt-2 text-[9px] text-[#A0958C]">
                      {formatReviewDate(review.createdAt)}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* ========================= Empty State ========================= */

        <div className="px-5 py-12 text-center sm:px-6">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#F8F5F0] text-[#8A7D72]">
            <MessageSquareQuote
              size={19}
              strokeWidth={1.6}
            />
          </div>

          <h3 className="mt-3 text-sm font-semibold text-[#29231F]">
            No reviews yet
          </h3>

          <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-[#8A7D72]">
            Customer product reviews will appear here once
            customers start reviewing their purchases.
          </p>
        </div>
      )}

      {/* ========================= Footer ========================= */}

      <div className="border-t border-[#6B3E1E]/8 px-5 py-3.5 sm:px-6">
        <Link
          href="/admin/reviews"
          className="group flex items-center justify-center gap-2 text-xs font-medium text-[#6B3E1E] transition-colors hover:text-[#A66A32]"
        >
          <span>Manage all reviews</span>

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
