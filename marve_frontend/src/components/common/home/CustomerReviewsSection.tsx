
"use client";

import Link from "next/link";

import {
  ArrowRight,
  RefreshCw,
  Quote,
  Star,
} from "lucide-react";

import useTestimonial from "@/src/hooks/user/useTestimonial";

/* =========================
   Helper: Customer Initials
========================= */

const getInitials = (name: string): string => {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
};

/* =========================
   Component
========================= */

export default function CustomerReviewsSection() {
  const {
    testimonials,
    isLoading,
    error,
    refreshTestimonials,
  } = useTestimonial();

  /* =========================
     Overall Rating
  ========================= */

  const averageRating =
    testimonials.length > 0
      ? (
          testimonials.reduce(
            (total, item) => total + item.rating,
            0
          ) / testimonials.length
        ).toFixed(1)
      : "0.0";

  return (
    <section className="w-full bg-[#F8F5F0] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* =========================
            Section Header
        ========================= */}

        <div className="flex flex-col items-center text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-[#A66A32]">
            Loved by our community
          </p>

          <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#29231F] sm:text-4xl lg:text-[42px]">
            Hear from Our Happy Customers
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-6 text-[#756B63] sm:text-base">
            Real experiences from people who bring MARVE into their everyday spaces.
          </p>

          {/* Overall Rating */}

          {!isLoading && testimonials.length > 0 && (
            <div className="mt-6 flex items-center gap-3">
              <div className="flex items-center gap-1 text-[#B7793F]">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star
                    key={index}
                    size={17}
                    fill={
                      index < Math.round(Number(averageRating))
                        ? "currentColor"
                        : "none"
                    }
                    strokeWidth={1.5}
                  />
                ))}
              </div>

              <span className="text-sm font-semibold text-[#4B2E1B]">
                {averageRating}
              </span>

              <span className="text-sm text-[#8A7D72]">
                from our customers
              </span>
            </div>
          )}
        </div>

        {/* =========================
            Loading State
        ========================= */}

        {isLoading && (
          <div className="mt-12 flex min-h-[280px] items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#E9DED1] border-t-[#6B3E1E]" />

              <p className="text-sm text-[#756B63]">
                Loading customer reviews...
              </p>
            </div>
          </div>
        )}

        {/* =========================
            Error State
        ========================= */}

        {!isLoading && error && (
          <div className="mt-12 flex min-h-[220px] flex-col items-center justify-center text-center">
            <p className="text-sm text-red-600">
              {error}
            </p>

            <button
              type="button"
              onClick={() => void refreshTestimonials()}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#6B3E1E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4B2C17]"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        )}

        {/* =========================
            Empty State
        ========================= */}

        {!isLoading && !error && testimonials.length === 0 && (
          <div className="mt-12 flex min-h-[220px] items-center justify-center">
            <p className="text-center text-sm text-[#756B63]">
              No customer reviews available at the moment.
            </p>
          </div>
        )}

        {/* =========================
            Testimonials
        ========================= */}

        {!isLoading && !error && testimonials.length > 0 && (
          <div className="mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 scrollbar-hide sm:gap-5">

            {testimonials.map((testimonial) => (
              <article
                key={testimonial.uuid}
                className="group relative flex w-[280px] shrink-0 snap-start flex-col rounded-2xl border border-[#E8DDD0] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#D4B18D] hover:shadow-[0_12px_35px_rgba(107,62,30,0.08)] sm:w-[320px] sm:p-7 md:w-[340px]"
              >
                {/* Featured Badge */}

                {testimonial.is_featured && (
                  <span className="absolute right-6 top-6 rounded-full bg-[#F5EBDD] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#8A572C]">
                    Featured
                  </span>
                )}

                {/* Quote Icon */}

                <div className="absolute bottom-6 right-6 text-[#E8D5C0]">
                  <Quote
                    size={32}
                    fill="currentColor"
                    strokeWidth={1}
                  />
                </div>

                {/* Stars */}

                <div className="flex items-center gap-1 text-[#B7793F]">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      size={15}
                      fill={
                        index < testimonial.rating
                          ? "currentColor"
                          : "none"
                      }
                      strokeWidth={1.5}
                    />
                  ))}
                </div>

                {/* Review Text */}

                <p className="mt-6 min-h-[120px] text-sm leading-7 text-[#5E5147] sm:text-[15px]">
                  “{testimonial.message}”
                </p>

                {/* Divider */}

                <div className="my-6 h-px bg-[#EEE5DC]" />

                {/* Customer Info */}

                <div className="flex items-center gap-3">

                  {/* Customer Image / Initials */}

                  {testimonial.customer_image ? (
                    <img
                      src={testimonial.customer_image}
                      alt={testimonial.customer_name}
                      loading="lazy"
                      className="h-11 w-11 shrink-0 rounded-full border border-[#E8DDD0] object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EDE0D1] text-sm font-semibold text-[#6B3E1E]">
                      {getInitials(testimonial.customer_name)}
                    </div>
                  )}

                  {/* Customer Details */}

                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-[#39312B]">
                      {testimonial.customer_name}
                    </h3>

                    {(testimonial.customer_role ||
                      testimonial.customer_company) && (
                      <p className="mt-1 truncate text-xs text-[#9A8D81]">
                        {[
                          testimonial.customer_role,
                          testimonial.customer_company,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}

          </div>
        )}

        {/* =========================
            Bottom CTA
        ========================= */}

        <div className="mt-12 flex justify-center">
          <Link
            href="/products"
            className="group inline-flex items-center gap-2 rounded-full border border-[#6B3E1E] px-7 py-3 text-sm font-semibold text-[#6B3E1E] transition-all duration-300 hover:bg-[#6B3E1E] hover:text-white"
          >
            Shop customer favourites

            <ArrowRight
              size={16}
              strokeWidth={1.8}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </div>

      </div>
    </section>
  );
}
