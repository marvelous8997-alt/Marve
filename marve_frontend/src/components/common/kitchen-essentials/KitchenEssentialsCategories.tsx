"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Archive,
  BedDouble,
  Brush,
  BrushCleaning,
  Cake,
  ChefHat,
  Coffee,
  Container,
  CookingPot,
  CupSoda,
  FolderTree,
  GlassWater,
  House,
  Lamp,
  LampDesk,
  LampCeiling,
  Lightbulb,
  Package,
  Palette,
  Pizza,
  Sofa,
  Sparkles,
  SprayCan,
  Utensils,
  UtensilsCrossed,
  Boxes,
  type LucideIcon,
} from "lucide-react";

import useCategory from "@/src/hooks/user/useCategory";
import type { UserCategory } from "@/src/types/user/category.types";

/* ========================= Category Icons ========================= */

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Archive,
  BedDouble,
  Brush,
  BrushCleaning,
  Cake,
  ChefHat,
  Coffee,
  Container,
  CookingPot,
  CupSoda,
  FolderTree,
  GlassWater,
  House,
  Lamp,
  LampDesk,
  LampCeiling,
  Lightbulb,
  Package,
  Palette,
  Pizza,
  Sofa,
  Sparkles,
  SprayCan,
  Utensils,
  UtensilsCrossed,
  Boxes,
};

const DEFAULT_CATEGORY_ICONS: Record<string, LucideIcon> = {
  cookware: CookingPot,
  "kitchen-essentials": ChefHat,
  "kitchen-storage": Container,
  "kitchen-utensils": UtensilsCrossed,
  serveware: Utensils,
  dinnerware: Coffee,
  "kitchen-organisers": Package,
  "storage-organizers": Container,
  "home-decor": Lamp,
  "home-utility": House,
  "living-room": Sofa,
  bedroom: BedDouble,
  bakeware: Cake,
  lighting: Lightbulb,
  cleaning: BrushCleaning,
};

const DEFAULT_ICON: LucideIcon = FolderTree;

const FALLBACK_IMAGE = "/assets/images/home/home_lifestyle.jpg";

const getCategoryIcon = (category: UserCategory): LucideIcon => {
  const iconName = category.icon?.trim();

  if (iconName && CATEGORY_ICONS[iconName]) {
    return CATEGORY_ICONS[iconName];
  }

  return (
    DEFAULT_CATEGORY_ICONS[category.slug?.toLowerCase()] ??
    DEFAULT_ICON
  );
};

/* ========================= Component ========================= */

export default function KitchenEssentialsCategories() {
  const {
    categories: backendCategories,
    isLoading,
    error,
    refreshCategories,
  } = useCategory();

const kitchenCategories = (backendCategories ?? []).filter(
  (category) => category.status === "ACTIVE"
);

  return (
    <section className="w-full bg-[#F8F5F0]">
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">

        {/* ========================= Heading ========================= */}

        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#A66A32] sm:text-xs">
              <ChefHat size={15} strokeWidth={1.5} />
              Shop by Category
            </div>

            <h2 className="mt-4 max-w-2xl text-3xl font-semibold leading-tight tracking-[-0.035em] text-[#29231F] sm:text-4xl lg:text-5xl">
              Everything for a kitchen
              <span className="text-[#A66A32]">
                {" "}you love using.
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#8A7D72] sm:text-base sm:leading-8">
              Explore thoughtfully chosen categories designed to make cooking,
              serving and organising feel beautifully effortless.
            </p>
          </div>

          <Link
            href="/products?category=kitchen-essentials"
            className="group inline-flex w-fit shrink-0 items-center gap-2 text-xs font-medium text-[#6B3E1E] transition-colors duration-300 hover:text-[#A66A32] sm:text-sm"
          >
            Explore all products

            <ArrowRight
              size={16}
              strokeWidth={1.6}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </div>


{/* ========================= Category Cards ========================= */}

<div className="mt-10 w-full pb-3 sm:mt-12">
  {isLoading ? (
    <div className="flex gap-3 overflow-hidden sm:gap-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="
            aspect-[0.82] w-[calc(50%-6px)] flex-none
            animate-pulse rounded-2xl bg-[#E8DED4]
            sm:w-[calc(33.333%-11px)]
            lg:w-[calc(22%-13px)]
            xl:w-[calc(20%-13px)]
          "
        />
      ))}
    </div>
  ) : error ? (
    <div className="rounded-2xl border border-[#E8DED4] bg-[#FFFDFC] px-5 py-10 text-center">
      <p className="text-sm text-[#8A7D72]">
        Unable to load kitchen categories.
      </p>

      <button
        type="button"
        onClick={() => void refreshCategories()}
        className="mt-4 rounded-full bg-[#A66A32] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#6B3E1E]"
      >
        Try Again
      </button>
    </div>
  ) : kitchenCategories.length > 0 ? (
    <div
      className="
        flex gap-3 overflow-x-auto overflow-y-hidden
        pb-4
        sm:gap-4
        snap-x snap-mandatory
        scrollbar-thin
        scrollbar-thumb-[#A66A32]
        scrollbar-track-[#F8F5F0]
      "
    >
      {kitchenCategories.map((category) => {
        const Icon = getCategoryIcon(category);

        return (
          <Link
            key={category.uuid || category.id}
            href={`/common/category?category=${encodeURIComponent(category.slug)}`}
            className="
              group relative min-w-0 flex-none
              w-[calc(50%-6px)]
              overflow-hidden rounded-2xl
              bg-[#EDE4DA]
              snap-start
              sm:w-[calc(33.333%-11px)]
              lg:w-[calc(22%-13px)]
              xl:w-[calc(20%-13px)]
              sm:rounded-3xl
            "
          >
            <div className="relative aspect-[0.82] overflow-hidden">
              <Image
                src={category.image?.trim() || FALLBACK_IMAGE}
                alt={category.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

              {/* Category Icon */}
              <div className="absolute left-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white/90 text-[#6B3E1E] shadow-sm transition-all duration-300 group-hover:scale-105 group-hover:bg-[#F1E2D1] sm:left-3 sm:top-3 sm:h-10 sm:w-10 lg:h-11 lg:w-11">
                <Icon
                  size={19}
                  strokeWidth={1.5}
                  className="sm:h-5 sm:w-5"
                />
              </div>

              {/* Arrow */}
              <div className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-white/90 text-[#6B3E1E] transition-all duration-300 group-hover:rotate-45 group-hover:bg-[#F1E2D1] sm:right-3 sm:top-3 sm:h-9 sm:w-9">
                <ArrowRight size={16} strokeWidth={1.6} />
              </div>

              {/* Category Details */}
              <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 lg:p-5">
                <h3 className="break-words text-base font-semibold leading-snug tracking-[-0.02em] text-white sm:text-xl lg:text-[21px]">
                  {category.name}
                </h3>

                {category.description && (
                  <p className="mt-1.5 line-clamp-2 text-[10px] leading-[1.5] text-white/85 sm:text-xs sm:leading-5">
                    {category.description}
                  </p>
                )}

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-white/90 sm:mt-3 sm:gap-2 sm:text-[9px] lg:text-[10px]">
                  <span>Shop Category</span>
                  <span className="h-px w-4 bg-white/70 transition-all duration-300 group-hover:w-7 sm:w-5" />
                </div>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  ) : (
    <div className="rounded-2xl border border-dashed border-[#DED3C9] bg-[#FCFAF7] px-5 py-12 text-center">
      <h3 className="text-lg font-semibold text-[#29231F]">
        No kitchen categories available
      </h3>

      <p className="mt-2 text-sm text-[#8A7D72]">
        Active kitchen categories will appear here when available.
      </p>
    </div>
  )}
</div>

      </div>
    </section>
  );
}