
"use client";

import Image from "next/image";
import {
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Hash,
  Link2,
  Package,
  Pencil,
  Play,
  Video,
  XCircle,
  Clapperboard,
  ShoppingBag,
  ArrowUpRight,
} from "lucide-react";
import {
  FaInstagram,
} from "react-icons/fa";

import type {
  Reel,
  ReelProductInfo,
} from "@/src/types/admin/reel.types";

/* ========================= Props ========================= */

interface ReelDetailsProps {
  reel: Reel;

  onEdit?: (reel: Reel) => void;
}

/* ========================= Helpers ========================= */

function formatDate(date?: string) {
  if (!date) {
    return "—";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatPrice(value?: number | string | null) {
  if (
    value === undefined ||
    value === null ||
    String(value).trim() === "" ||
    !Number.isFinite(Number(value))
  ) {
    return "₹0.00";
  }

  return `₹${Number(value).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/* ========================= Types ========================= */

type ReelDetailsRecord = Reel & {
  instagram_url?: string;

  video_url?: string;
  video_public_id?: string | null;

  thumbnail_url?: string | null;
  thumbnail_public_id?: string | null;

  product_id?: number;

  sort_order?: number;

  product?: ReelProductInfo | null;
};

/* ========================= Setting Badge ========================= */

function SettingBadge({
  label,
  active,
  icon: Icon,
}: {
  label: string;
  active: boolean;
  icon: React.ComponentType<{
    size?: number;
    strokeWidth?: number;
  }>;
}) {
  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
        active
          ? "bg-[#6B3E1E]/8 text-[#6B3E1E]"
          : "bg-[#F3F0ED] text-[#A0958C]"
      }`}
    >
      <Icon size={11} strokeWidth={1.8} />

      {label}
    </div>
  );
}

/* ========================= Information Card ========================= */

function InfoCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{
    size?: number;
    strokeWidth?: number;
  }>;
}) {
  return (
    <div className="rounded-xl bg-[#F8F5F0]/70 p-3.5">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#6B3E1E]">
          <Icon size={15} strokeWidth={1.7} />
        </span>

        <div className="min-w-0">
          <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-[#A0958C]">
            {label}
          </p>

          <p className="mt-0.5 break-words text-sm font-semibold text-[#29231F]">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ========================= Component ========================= */

export default function ReelDetails({
  reel,
  onEdit,
}: ReelDetailsProps) {
  const detailReel = reel as ReelDetailsRecord;

  /* ========================= Normalize Data ========================= */

  const title = reel.title || "Untitled Reel";

  const subtitle = reel.subtitle || "";

  const instagramUrl =
    reel.instagramUrl ||
    detailReel.instagram_url ||
    "";

  const videoUrl =
    reel.videoUrl ||
    detailReel.video_url ||
    "";

  const thumbnailUrl =
    reel.thumbnailUrl ||
    detailReel.thumbnail_url ||
    "";

  const videoPublicId =
    reel.videoPublicId ||
    detailReel.video_public_id ||
    "";

  const thumbnailPublicId =
    reel.thumbnailPublicId ||
    detailReel.thumbnail_public_id ||
    "";

  const productId =
    reel.productId ??
    detailReel.product_id ??
    reel.product?.id ??
    0;

  const product = reel.product ?? null;

  const sortOrder =
    reel.sortOrder ??
    detailReel.sort_order ??
    0;

  const isActive = reel.status === "ACTIVE";

  const productName =
    product?.name || "Product not assigned";

  const productSlug =
    product?.slug || "";

  const productPrice = product?.price;

  const productUrl = productSlug
    ? `/common/products/${productSlug}`
    : "";

  /* ========================= Render ========================= */

  return (
    <div className="space-y-5">

      {/* ========================= Reel Overview ========================= */}

      <section className="overflow-hidden rounded-2xl border border-[#6B3E1E]/10 bg-white">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:p-6">

          {/* Thumbnail */}

          <div className="relative aspect-[9/16] w-28 shrink-0 overflow-hidden rounded-2xl border border-[#6B3E1E]/10 bg-[#F8F5F0] sm:w-32">
            {thumbnailUrl ? (
              <Image
                src={thumbnailUrl}
                alt={title}
                fill
                sizes="128px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#6B3E1E]">
                <Clapperboard
                  size={32}
                  strokeWidth={1.35}
                />

                <span className="text-[9px] font-semibold">
                  No Thumbnail
                </span>
              </div>
            )}

            {videoUrl && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#6B3E1E] shadow-md">
                  <Play
                    size={16}
                    fill="currentColor"
                    strokeWidth={1.5}
                  />
                </span>
              </div>
            )}
          </div>

          {/* Main Information */}

          <div className="min-w-0 flex-1">

            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold tracking-[-0.015em] text-[#29231F]">
                {title}
              </h2>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                  isActive
                    ? "bg-[#6B3E1E]/8 text-[#6B3E1E]"
                    : "bg-[#F3F0ED] text-[#8A7D72]"
                }`}
              >
                {isActive ? (
                  <CheckCircle2 size={11} strokeWidth={1.8} />
                ) : (
                  <XCircle size={11} strokeWidth={1.8} />
                )}

                {isActive ? "Active" : "Inactive"}
              </span>
            </div>

            {/* Subtitle */}

            {subtitle && (
              <p className="mt-2 text-xs leading-5 text-[#665B53]">
                {subtitle}
              </p>
            )}

            {/* Reel ID */}

            <p className="mt-2 break-all text-[10px] text-[#A0958C]">
              Reel ID: #{reel.id}
            </p>

            {/* Associated Product */}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8F5F0] px-2.5 py-1 text-[10px] font-medium text-[#665B53]">
                <ShoppingBag
                  size={11}
                  strokeWidth={1.8}
                  className="text-[#A66A32]"
                />

                {productName}
              </span>
            </div>

            {/* Reel Settings */}

            <div className="mt-3 flex flex-wrap gap-1.5">
              <SettingBadge
                label="Video Available"
                active={Boolean(videoUrl)}
                icon={Video}
              />

              <SettingBadge
                label="Thumbnail Available"
                active={Boolean(thumbnailUrl)}
                icon={Clapperboard}
              />

              <SettingBadge
                label="Instagram Linked"
                active={Boolean(instagramUrl)}
                icon={FaInstagram}
              />
            </div>
          </div>

          {/* Edit Button */}

          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(reel)}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#6B3E1E]/10 bg-white px-3 text-[10px] font-semibold text-[#6B3E1E] transition-all duration-200 hover:bg-[#F8F5F0] active:scale-[0.98]"
            >
              <Pencil size={13} strokeWidth={1.8} />

              <span>Edit</span>
            </button>
          )}
        </div>
      </section>

      {/* ========================= Reel Information ========================= */}

      <section className="rounded-2xl border border-[#6B3E1E]/10 bg-white p-5 sm:p-6">

        <div className="mb-5">
          <h3 className="text-sm font-semibold text-[#29231F]">
            Reel Information
          </h3>

          <p className="mt-1 text-[10px] leading-5 text-[#8A7D72]">
            Overview of the Reel configuration and display settings.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

          <InfoCard
            label="Reel ID"
            value={`#${reel.id}`}
            icon={Hash}
          />

          <InfoCard
            label="Product ID"
            value={productId || "—"}
            icon={Package}
          />

          <InfoCard
            label="Sort Order"
            value={`#${sortOrder}`}
            icon={Hash}
          />

          <InfoCard
            label="Status"
            value={isActive ? "Active" : "Inactive"}
            icon={isActive ? CheckCircle2 : XCircle}
          />

          {reel.createdAt && (
            <InfoCard
              label="Created"
              value={formatDate(reel.createdAt)}
              icon={CalendarDays}
            />
          )}

          {reel.updatedAt && (
            <InfoCard
              label="Updated"
              value={formatDate(reel.updatedAt)}
              icon={CalendarDays}
            />
          )}
        </div>
      </section>

      {/* ========================= Associated Product ========================= */}

      <section className="rounded-2xl border border-[#6B3E1E]/10 bg-white p-5 sm:p-6">

        <div className="mb-5">
          <h3 className="text-sm font-semibold text-[#29231F]">
            Associated Product
          </h3>

          <p className="mt-1 text-[10px] leading-5 text-[#8A7D72]">
            Product linked to this Reel for the Shop Now action.
          </p>
        </div>

        {product ? (
          <div className="flex flex-col gap-4 rounded-xl bg-[#F8F5F0]/70 p-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex min-w-0 items-center gap-3">

              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#6B3E1E]">
                <ShoppingBag size={20} strokeWidth={1.6} />
              </span>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#29231F]">
                  {productName}
                </p>

                {productSlug && (
                  <p className="mt-1 break-all text-[10px] text-[#8A7D72]">
                    /{productSlug}
                  </p>
                )}

                <p className="mt-1 text-xs font-semibold text-[#6B3E1E]">
                  {formatPrice(productPrice)}
                </p>
              </div>
            </div>

            {productUrl && (
              <a
                href={productUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#6B3E1E]/10 bg-white px-3 text-[10px] font-semibold text-[#6B3E1E] transition-all duration-200 hover:bg-[#F8F5F0]"
              >
                View Product

                <ArrowUpRight size={13} strokeWidth={1.8} />
              </a>
            )}
          </div>
        ) : (
          <div className="flex min-h-24 items-center justify-center rounded-xl bg-[#F8F5F0]/70">
            <div className="text-center">
              <Package
                size={24}
                strokeWidth={1.4}
                className="mx-auto text-[#A0958C]"
              />

              <p className="mt-2 text-xs text-[#8A7D72]">
                Product information is not available.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* ========================= Instagram Information ========================= */}

      <section className="rounded-2xl border border-[#6B3E1E]/10 bg-white p-5 sm:p-6">

        <div className="mb-4">
          <h3 className="text-sm font-semibold text-[#29231F]">
            Instagram Information
          </h3>

          <p className="mt-1 text-[10px] leading-5 text-[#8A7D72]">
            Original Instagram Reel URL linked to this content.
          </p>
        </div>

        {instagramUrl ? (
          <div className="flex flex-col gap-3 rounded-xl bg-[#F8F5F0]/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex min-w-0 items-start gap-2">
              <FaInstagram
                size={16}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0 text-[#6B3E1E]"
              />

              <p className="min-w-0 break-all text-xs font-medium text-[#6B3E1E]">
                {instagramUrl}
              </p>
            </div>

            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#6B3E1E]/10 bg-white px-3 text-[10px] font-semibold text-[#6B3E1E] transition-all duration-200 hover:bg-[#F8F5F0]"
            >
              Open Instagram

              <ExternalLink size={12} strokeWidth={1.8} />
            </a>
          </div>
        ) : (
          <div className="rounded-xl bg-[#F8F5F0]/70 px-4 py-5 text-center">
            <FaInstagram
              size={22}
              strokeWidth={1.4}
              className="mx-auto text-[#A0958C]"
            />

            <p className="mt-2 text-xs text-[#8A7D72]">
              Instagram URL is not available.
            </p>
          </div>
        )}
      </section>

      {/* ========================= Reel Video ========================= */}

      <section className="overflow-hidden rounded-2xl border border-[#6B3E1E]/10 bg-white p-5 sm:p-6">

        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-[#29231F]">
              Reel Video
            </h3>

            <p className="mt-1 text-[10px] leading-5 text-[#8A7D72]">
              Cloudinary-hosted video used for Reel playback on the storefront.
            </p>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#F8F5F0] px-2.5 py-1 text-[10px] font-semibold text-[#6B3E1E]">
            <Video size={12} strokeWidth={1.8} />

            Video
          </span>
        </div>

        {videoUrl ? (
          <>
            <div className="flex justify-center overflow-hidden rounded-xl border border-[#6B3E1E]/10 bg-black p-2">
              <video
                key={videoUrl}
                src={videoUrl}
                controls
                playsInline
                preload="metadata"
                poster={thumbnailUrl || undefined}
                className="max-h-[560px] w-full max-w-[340px] rounded-lg object-contain"
              >
                Your browser does not support video playback.
              </video>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-[#8A7D72]">
              <CheckCircle2
                size={12}
                className="shrink-0 text-[#6B3E1E]"
              />

              Video is available for this Reel.
            </div>

            {videoPublicId && (
              <div className="mt-3 rounded-xl bg-[#F8F5F0]/70 px-3.5 py-3">
                <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-[#A0958C]">
                  Cloudinary Video Public ID
                </p>

                <p className="mt-1 break-all text-xs font-medium text-[#665B53]">
                  {videoPublicId}
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="flex min-h-36 items-center justify-center rounded-xl bg-[#F8F5F0]/70">
            <div className="text-center">
              <Video
                size={28}
                strokeWidth={1.4}
                className="mx-auto text-[#A0958C]"
              />

              <p className="mt-2 text-xs text-[#8A7D72]">
                No video uploaded for this Reel.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* ========================= Reel Thumbnail ========================= */}

      <section className="rounded-2xl border border-[#6B3E1E]/10 bg-white p-5 sm:p-6">

        <div className="mb-5">
          <h3 className="text-sm font-semibold text-[#29231F]">
            Reel Thumbnail
          </h3>

          <p className="mt-1 text-[10px] leading-5 text-[#8A7D72]">
            Thumbnail displayed before the Reel video starts playing.
          </p>
        </div>

        {thumbnailUrl ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">

            <div className="relative aspect-[9/16] w-36 overflow-hidden rounded-xl border border-[#6B3E1E]/10 bg-[#F8F5F0]">
              <Image
                src={thumbnailUrl}
                alt={`${title} thumbnail`}
                fill
                sizes="144px"
                className="object-cover"
              />
            </div>

            <div className="min-w-0 flex-1 rounded-xl bg-[#F8F5F0]/70 p-3.5">
              <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-[#A0958C]">
                Thumbnail Status
              </p>

              <p className="mt-1.5 text-sm font-semibold text-[#6B3E1E]">
                Available
              </p>

              {thumbnailPublicId && (
                <>
                  <p className="mt-4 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#A0958C]">
                    Cloudinary Thumbnail Public ID
                  </p>

                  <p className="mt-1 break-all text-xs text-[#665B53]">
                    {thumbnailPublicId}
                  </p>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="flex min-h-28 items-center justify-center rounded-xl bg-[#F8F5F0]/70">
            <div className="text-center">
              <Clapperboard
                size={24}
                strokeWidth={1.4}
                className="mx-auto text-[#A0958C]"
              />

              <p className="mt-2 text-xs text-[#8A7D72]">
                No thumbnail uploaded.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* ========================= URL Information ========================= */}

      <section className="rounded-2xl border border-[#6B3E1E]/10 bg-white p-5 sm:p-6">

        <div className="mb-4">
          <h3 className="text-sm font-semibold text-[#29231F]">
            URL Information
          </h3>
        </div>

        <div className="space-y-3">

          {/* Instagram URL */}

          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[#F8F5F0]/70 px-4 py-3.5">
            <FaInstagram
              size={13}
              className="shrink-0 text-[#A66A32]"
            />

            <span className="shrink-0 text-[10px] font-medium text-[#A0958C]">
              Instagram
            </span>

            <span className="min-w-0 flex-1 break-all text-xs font-semibold text-[#6B3E1E]">
              {instagramUrl || "Not available"}
            </span>

            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open Instagram Reel"
                className="shrink-0 text-[#A66A32] hover:text-[#6B3E1E]"
              >
                <ExternalLink size={13} />
              </a>
            )}
          </div>

          {/* Video URL */}

          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[#F8F5F0]/70 px-4 py-3.5">
            <Video
              size={13}
              className="shrink-0 text-[#A66A32]"
            />

            <span className="shrink-0 text-[10px] font-medium text-[#A0958C]">
              Cloudinary Video
            </span>

            <span className="min-w-0 flex-1 break-all text-xs font-semibold text-[#6B3E1E]">
              {videoUrl || "Not available"}
            </span>
          </div>

          {/* Thumbnail URL */}

          {thumbnailUrl && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[#F8F5F0]/70 px-4 py-3.5">
              <Link2
                size={13}
                className="shrink-0 text-[#A66A32]"
              />

              <span className="shrink-0 text-[10px] font-medium text-[#A0958C]">
                Thumbnail
              </span>

              <span className="min-w-0 flex-1 break-all text-xs font-semibold text-[#6B3E1E]">
                {thumbnailUrl}
              </span>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
