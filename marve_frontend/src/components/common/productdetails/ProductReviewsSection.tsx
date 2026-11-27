
"use client";

import { useEffect, useState } from "react";
import {
  Star,
  UserRound,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
} from "lucide-react";

import useReview from "@/src/hooks/user/useReview";

import type {
  UserReviewWithRelations,
} from "@/src/types/user/review.types";

interface ProductReviewsSectionProps {
  productUuid: string;
}

const REVIEWS_PER_PAGE = 5;

const formatReviewDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

function RatingStars({
  rating,
  size = "h-4 w-4",
}: {
  rating: number;
  size?: string;
}) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${size} ${
            star <= rating
              ? "fill-[#C58A3A] text-[#C58A3A]"
              : "fill-[#E9E1D8] text-[#E9E1D8]"
          }`}
        />
      ))}
    </div>
  );
}

function getCustomerName(
  review: UserReviewWithRelations
) {
  const firstName = review.user?.firstName?.trim() || "";
  const lastName = review.user?.lastName?.trim() || "";

  const fullName = `${firstName} ${lastName}`.trim();

  return fullName || "Verified Customer";
}

const DEFAULT_RATING_COUNTS = {
  1: 0,
  2: 0,
  3: 0,
  4: 0,
  5: 0,
};

function RatingSummary({
  totalReviews,
  averageRating,
  ratingCounts = DEFAULT_RATING_COUNTS,
}: {
  totalReviews: number;
  averageRating: number;
  ratingCounts?: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}) {
  return (
    <div className="rounded-3xl border border-[#E7DED4] bg-[#FCFAF7] p-5 sm:p-8">
      <div className="grid gap-8 md:grid-cols-[220px_1fr] md:items-center">
        <div className="text-center md:border-r md:border-[#E7DED4] md:pr-8">
          <p className="text-sm font-medium text-[#8A7D72]">
            Overall Rating
          </p>

          <h3 className="mt-3 text-5xl font-semibold tracking-tight text-[#4B371C]">
            {averageRating.toFixed(1)}
          </h3>

          <div className="mt-3 flex justify-center">
            <RatingStars rating={Math.round(averageRating)} size="h-5 w-5" />
          </div>

          <p className="mt-3 text-sm text-[#8A7D72]">
            Based on {totalReviews}{" "}
            {totalReviews === 1 ? "rating" : "ratings"}
          </p>
        </div>

        <div className="space-y-3">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = ratingCounts[
            star as keyof typeof ratingCounts
            ] ?? 0;

            const percentage =
              totalReviews > 0
                ? (count / totalReviews) * 100
                : 0;

            return (
              <div
                key={star}
                className="flex items-center gap-3"
              >
                <div className="flex w-12 shrink-0 items-center gap-1 text-sm text-[#76685D]">
                  <span>{star}</span>
                  <Star className="h-3.5 w-3.5 fill-[#C58A3A] text-[#C58A3A]" />
                </div>

                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#E9E1D8]">
                  <div
                    className="h-full rounded-full bg-[#A66A32] transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <span className="w-8 text-right text-xs tabular-nums text-[#8A7D72]">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ReviewCard({
  review,
}: {
  review: UserReviewWithRelations;
}) {
  const images = (review.media ?? []).filter(
    (item) => item.media_type === "IMAGE"
  );

  const videos = (review.media ?? []).filter(
    (item) => item.media_type === "VIDEO"
  );

  return (
    <article className="border-b border-[#E7DED4] py-7 last:border-b-0">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F1E8DE] text-[#6B3E1E]">
            <UserRound className="h-5 w-5" />
          </div>

          <div>
            <p className="text-sm font-semibold text-[#39312B]">
              {getCustomerName(review)}
            </p>

            <p className="mt-1 text-xs text-[#A0958C]">
              {formatReviewDate(review.createdAt)}
            </p>
          </div>
        </div>

        <RatingStars rating={review.rating} />
      </div>

      {review.title && (
        <h4 className="mt-5 text-base font-semibold text-[#39312B]">
          {review.title}
        </h4>
      )}

      <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#76685D]">
        {review.comment}
      </p>

      {(images.length > 0 || videos.length > 0) && (
        <div className="mt-5">
          <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8A7D72]">
            <ImageIcon className="h-4 w-4" />
            Customer Photos & Videos
          </p>

          <div className="flex flex-wrap gap-3">
            {images.map((media) => (
              <a
                key={media.uuid}
                href={media.media_url}
                target="_blank"
                rel="noopener noreferrer"
                className="block h-24 w-24 overflow-hidden rounded-xl border border-[#E7DED4] bg-[#F8F5F0] sm:h-28 sm:w-28"
              >
                <img
                  src={media.media_url}
                  alt="Customer review"
                  className="h-full w-full object-cover transition-transform hover:scale-105"
                />
              </a>
            ))}

            {videos.map((media) => (
              <video
                key={media.uuid}
                src={media.media_url}
                controls
                preload="metadata"
                className="h-28 w-44 rounded-xl border border-[#E7DED4] bg-black object-cover"
              />
            ))}
          </div>
        </div>
      )}
    </article>
  );
}

export default function ProductReviewsSection({
  productUuid,
}: ProductReviewsSectionProps) {
  const {
    productReviews,
    productReviewStats,
    productReviewsPagination,
    isFetchingProductReviews,
    isFetchingProductStats,
    fetchProductReviews,
    fetchProductReviewStats,
  } = useReview();

  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!productUuid) return;

    void fetchProductReviewStats(productUuid);
  }, [productUuid, fetchProductReviewStats]);

  useEffect(() => {
    if (!productUuid) return;

    void fetchProductReviews(productUuid, {
      page,
      limit: REVIEWS_PER_PAGE,
    });
  }, [productUuid, page, fetchProductReviews]);

  const totalPages = productReviewsPagination?.totalPages ?? 0;

  const stats = productReviewStats as
  | (typeof productReviewStats & {
      ratingBreakdown?: typeof DEFAULT_RATING_COUNTS;
    })
  | null;

const ratingCounts =
  stats?.ratingCounts ??
  stats?.ratingBreakdown ??
  DEFAULT_RATING_COUNTS;

  return (
    <section className="mt-16 border-t border-[#E7DED4] pt-10 sm:mt-20 sm:pt-14">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A66A32]">
            Customer Experiences
          </p>

          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#29231F] sm:text-3xl">
            Ratings & Reviews
          </h2>

          <p className="mt-2 text-sm leading-7 text-[#8A7D72]">
            See what customers think about this product.
          </p>
        </div>

        {isFetchingProductStats ? (
          <div className="h-52 animate-pulse rounded-3xl bg-[#F2EBE3]" />
        ) : productReviewStats ? (
          <RatingSummary
  totalReviews={stats?.totalReviews ?? 0}
  averageRating={stats?.averageRating ?? 0}
  ratingCounts={ratingCounts}
/>
        ) : (
          <div className="rounded-3xl border border-[#E7DED4] bg-[#FCFAF7] p-8 text-center">
            <p className="text-sm text-[#8A7D72]">
              Rating information is currently unavailable.
            </p>
          </div>
        )}

        <div className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7DED4] pb-5">
            <h3 className="text-xl font-semibold text-[#39312B]">
              Customer Reviews
            </h3>

            <p className="text-sm text-[#8A7D72]">
              {productReviewsPagination?.total ?? 0} reviews
            </p>
          </div>

          {isFetchingProductReviews ? (
            <div className="space-y-6 py-7">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="animate-pulse border-b border-[#E7DED4] pb-7"
                >
                  <div className="h-10 w-40 rounded-lg bg-[#F2EBE3]" />
                  <div className="mt-5 h-4 w-32 rounded bg-[#F2EBE3]" />
                  <div className="mt-3 h-16 rounded-xl bg-[#F2EBE3]" />
                </div>
              ))}
            </div>
          ) : productReviews.length > 0 ? (
            <>
              <div>
                {productReviews.map((review) => (
                  <ReviewCard
                    key={review.uuid}
                    review={review}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-5">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((previous) => previous - 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E7DED4] text-[#6B3E1E] transition-colors hover:bg-[#F8F5F0] disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>

                  <span className="text-sm text-[#76685D]">
                    Page {page} of {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((previous) => previous + 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E7DED4] text-[#6B3E1E] transition-colors hover:bg-[#F8F5F0] disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Next page"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F5F0] text-[#A66A32]">
                <Star className="h-6 w-6" />
              </div>

              <h4 className="mt-4 text-base font-semibold text-[#39312B]">
                No reviews yet
              </h4>

              <p className="mt-2 text-sm text-[#8A7D72]">
                Be the first to share your experience with this product.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
