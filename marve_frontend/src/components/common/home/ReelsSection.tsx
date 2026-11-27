
"use client";

import Link from "next/link";

import {
  Play,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import useReel from "@/src/hooks/user/useReel";

/* =========================
   Component
========================= */

export default function ReelsSection() {
  const {
    reels,
    isLoading,
    error,
    refreshReels,
  } = useReel();

  return (
    <section className="w-full bg-[#F8F5F0] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* =========================
            Section Header
        ========================= */}

        <div className="flex flex-col items-center text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-[#A66A32]">
            Inspired by everyday living
          </p>

          <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#29231F] sm:text-4xl lg:text-[42px]">
            See MARVE in action
          </h2>

          <p className="mt-4 max-w-lg text-sm leading-6 text-[#756B63] sm:text-base">
            Discover how our thoughtfully selected essentials fit beautifully
            into everyday homes.
          </p>
        </div>

        {/* =========================
            Loading State
        ========================= */}

        {isLoading && (
          <div className="mt-12 flex min-h-[280px] items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#E9DED1] border-t-[#6B3E1E]" />

              <p className="text-sm text-[#756B63]">
                Loading reels...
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
              onClick={() => void refreshReels()}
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

        {!isLoading && !error && reels.length === 0 && (
          <div className="mt-12 flex min-h-[220px] items-center justify-center">
            <p className="text-center text-sm text-[#756B63]">
              No reels available at the moment.
            </p>
          </div>
        )}

        {/* =========================
            Reels
        ========================= */}

        {!isLoading && !error && reels.length > 0 && (
          <div className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-5 scrollbar-hide sm:gap-5">
{reels.map((reel) => (
  <div
    key={reel.uuid}
    className="group relative min-w-[72%] flex-shrink-0 snap-start overflow-hidden rounded-2xl bg-[#E9DED1] sm:min-w-[38%] md:min-w-[29%] lg:min-w-[19%]"
  >
    {/* Video - Open Instagram Reel */}
    <a
      href={reel.instagram_url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Watch ${reel.title} on Instagram`}
      className="relative block aspect-[9/14] w-full overflow-hidden bg-[#D8C4B0]"
    >
      <video
        src={reel.video_url}
        poster={reel.thumbnail_url || undefined}
        muted
        loop
        playsInline
        autoPlay
        preload="metadata"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
      />

      {/* Dark Gradient */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/10" />

      {/* Play Icon */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-white/20 text-white backdrop-blur-sm transition-all duration-300 group-hover:scale-110 group-hover:bg-white/30">
        <Play
          size={19}
          fill="currentColor"
          strokeWidth={1.5}
        />
      </div>
    </a>

    {/* Reel Content */}
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-4 text-white sm:p-5">
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F1D4B0]">
        MARVE HOME
      </p>

      <h3 className="text-base font-semibold leading-5 sm:text-lg">
        {reel.title}
      </h3>

      {reel.subtitle && (
        <p className="mt-2 text-xs leading-5 text-white/80">
          {reel.subtitle}
        </p>
      )}

      {/* Product Details Link */}
      {reel.product?.slug && (
        <Link
          href={`/common/products/${encodeURIComponent(
            reel.product.slug
          )}`}
          className="pointer-events-auto mt-4 inline-flex items-center gap-2 text-xs font-semibold text-white underline-offset-4 transition-all hover:underline"
        >
          Shop now

          <ArrowRight
            size={13}
            strokeWidth={2}
          />
        </Link>
      )}
    </div>
  </div>
))}
          </div>
        )}

        {/* =========================
            Bottom CTA
        ========================= */}

        <div className="mt-8 flex justify-center">
          <Link
            href="/products"
            className="group inline-flex items-center gap-2 rounded-full border border-[#6B3E1E] px-6 py-3 text-sm font-semibold text-[#6B3E1E] transition-all duration-300 hover:bg-[#6B3E1E] hover:text-white"
          >
            Explore all products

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
