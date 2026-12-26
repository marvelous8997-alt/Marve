"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Archive,
  BedDouble,
  Box,
  Boxes,
  Brush,
  BrushCleaning,
  Cake,
  CakeSlice,
  CalendarDays,
  CheckCircle2,
  ChefHat,
  Coffee,
  Container,
  CookingPot,
  CupSoda,
  Egg,
  Flower2,
  FolderTree,
  GlassWater,
  Hammer,
  Hash,
  Heart,
  House,
  Lamp,
  LampCeiling,
  LampDesk,
  Lightbulb,
  LightbulbOff,
  Layers,
  Microwave,
  Package,
  Palette,
  Pencil,
  Pizza,
  Salad,
  Sofa,
  Sparkles,
  SprayCan,
  Sun,
  Trash2,
  Utensils,
  UtensilsCrossed,
  Wheat,
  Wine,
  Wrench,
  XCircle,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import useCategory from "@/src/hooks/user/useCategory";

/* ========================= Icon Mapping ========================= */

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Archive,
  BedDouble,
  Box,
  Boxes,
  Brush,
  BrushCleaning,
  Cake,
  CakeSlice,
  CalendarDays,
  CheckCircle2,
  ChefHat,
  Coffee,
  Container,
  CookingPot,
  CupSoda,
  Egg,
  Flower2,
  FolderTree,
  GlassWater,
  Hammer,
  Hash,
  Heart,
  House,
  Lamp,
  LampCeiling,
  LampDesk,
  Lightbulb,
  LightbulbOff,
  Layers,
  Microwave,
  Package,
  Palette,
  Pencil,
  Pizza,
  Salad,
  Sofa,
  Sparkles,
  SprayCan,
  Sun,
  Trash2,
  Utensils,
  UtensilsCrossed,
  Wheat,
  Wine,
  Wrench,
  XCircle,
};

const DEFAULT_CATEGORY_ICONS: Record<string, LucideIcon> = {
  kitchen: CookingPot,
  "kitchen-essentials": CookingPot,
  cookware: ChefHat,
  dining: Utensils,
  "dining-serveware": Coffee,
  storage: Archive,
  "storage-organizers": Container,
  "home-decor": Lamp,
  "living-room": Sofa,
  bedroom: BedDouble,
  cleaning: BrushCleaning,
  "home-utility": House,
  "home-essentials": Sparkles,
  "coffee-tea": Coffee,
  bakeware: Cake,
  lighting: Lightbulb,
};

const DEFAULT_ICON: LucideIcon = FolderTree;

const FALLBACK_IMAGE = "/assets/images/home/home_lifestyle.jpg";

/* ========================= Component ========================= */

export default function HomeEssentialsCategories() {
  const {
    categories,
    isLoading,
    error,
    refreshCategories,
  } = useCategory();

  return (
    <section className="w-full bg-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        {/* ========================= Heading ========================= */}

        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A66A32] sm:text-xs">
              <span className="h-px w-8 bg-[#C98A50]" />

              Shop Home Essentials
            </div>

            <h2 className="mt-4 max-w-xl text-3xl font-semibold leading-tight tracking-[-0.03em] text-[#29231F] sm:text-4xl lg:text-5xl">
              Everything for a home
              <span className="text-[#A66A32]">
                {" "}
                you love living in.
              </span>
            </h2>
          </div>

          <Link
            href="/products"
            className="group inline-flex w-fit items-center gap-2 text-xs font-medium text-[#6B3E1E] transition-colors duration-300 hover:text-[#A66A32] sm:text-sm"
          >
            Explore all products

            <ArrowUpRight
              size={16}
              strokeWidth={1.6}
              className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </Link>
        </div>

        {/* ========================= Loading State ========================= */}

        {isLoading && categories.length === 0 && (
          <div
            className="mt-10 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-5 lg:grid-cols-3"
            aria-label="Loading categories"
            aria-busy="true"
          >
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl bg-[#EDE4DA] sm:rounded-3xl"
              >
                <div className="aspect-[0.88] animate-pulse bg-[#E8DCCE] sm:aspect-[1]" />
              </div>
            ))}
          </div>
        )}

        {/* ========================= Error State ========================= */}

        {error && categories.length === 0 && !isLoading && (
          <div className="mt-10 rounded-2xl border border-[#E8DED4] bg-[#FCFAF7] px-5 py-10 text-center">
            <p className="text-sm text-[#756B63]">
              Unable to load categories. Please try again.
            </p>

            <button
              type="button"
              onClick={() => void refreshCategories()}
              className="mt-4 rounded-full bg-[#6B3E1E] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#8B5E34]"
            >
              Retry
            </button>
          </div>
        )}

        {/* ========================= Empty State ========================= */}

        {!isLoading && !error && categories.length === 0 && (
          <div className="mt-10 rounded-2xl border border-dashed border-[#DED3C9] bg-[#FCFAF7] px-5 py-10 text-center">
            <p className="text-sm text-[#756B63]">
              No categories available right now.
            </p>
          </div>
        )}

        {/* ========================= Dynamic Category Grid ========================= */}


{/* ========================= Dynamic Category Scroll ========================= */}

{categories.length > 0 && (
  <div className="mt-10 sm:mt-12">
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
      {categories.map((category) => {
        const Icon =
          (category.icon
            ? CATEGORY_ICONS[category.icon]
            : undefined) ??
          DEFAULT_CATEGORY_ICONS[category.slug] ??
          DEFAULT_ICON;

        const imageSrc = category.image?.trim() || FALLBACK_IMAGE;

        return (
          <Link
            key={category.id}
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
                src={imageSrc}
                alt={category.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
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
                <ArrowUpRight size={16} strokeWidth={1.6} />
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
                  <span>Explore Category</span>
                  <span className="h-px w-4 bg-white/70 transition-all duration-300 group-hover:w-7 sm:w-5" />
                </div>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  </div>
)}

      </div>
    </section>
  );
}