
"use client";

import {
  ArrowUpRight,
  Clapperboard,
  ExternalLink,
  Film,
  Package,
} from "lucide-react";
import {
  FaInstagram,
} from "react-icons/fa";

import Image from "next/image";

import ReelActionMenu from "@/src/components/admin/reel/ReelActionMenu";

import type { Reel } from "@/src/types/admin/reel.types";

/* ========================= Props ========================= */

interface ReelTableProps {
  reels?: Reel[];

  onView?: (reel: Reel) => void;
  onEdit?: (reel: Reel) => void;
  onDelete?: (reel: Reel) => void;
  onToggleStatus?: (reel: Reel) => void;

  isUpdatingStatus?: boolean;
}
/* ========================= Helpers ========================= */

type ReelDisplayData = Reel & {
  instagram_url?: string;
  video_url?: string;
  thumbnail_url?: string | null;
  sort_order?: number;

  product?: {
    id?: number;
    uuid?: string;
    name?: string;
    slug?: string;
  } | null;
};

function getThumbnail(reel: Reel): string | null {
  const item = reel as ReelDisplayData;

  return (
    reel.thumbnailUrl ||
    item.thumbnail_url ||
    null
  );
}

function getVideoUrl(reel: Reel): string {
  const item = reel as ReelDisplayData;

  return reel.videoUrl || item.video_url || "";
}

function getInstagramUrl(reel: Reel): string {
  const item = reel as ReelDisplayData;

  return reel.instagramUrl || item.instagram_url || "";
}

function getProductName(reel: Reel): string {
  return reel.product?.name || "Product unavailable";
}

function getProductSlug(reel: Reel): string {
  return reel.product?.slug || "";
}

function getSortOrder(reel: Reel): number {
  const item = reel as ReelDisplayData;

  return reel.sortOrder ?? item.sort_order ?? 0;
}

/* ========================= Component ========================= */

export default function ReelTable({
  reels = [],
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
  isUpdatingStatus = false,
}: ReelTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#6B3E1E]/10 bg-white shadow-[0_4px_18px_rgba(41,35,31,0.035)]">

      {/* ========================= Desktop Table ========================= */}

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[1050px]">

          <thead>
            <tr className="border-b border-[#6B3E1E]/8 bg-[#F8F5F0]/60">

              <th className="px-5 py-3.5 text-left text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8A7D72]">
                Reel
              </th>

              <th className="px-4 py-3.5 text-left text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8A7D72]">
                Product
              </th>

              <th className="px-4 py-3.5 text-left text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8A7D72]">
                Instagram
              </th>

              <th className="px-4 py-3.5 text-center text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8A7D72]">
                Status
              </th>

              <th className="px-4 py-3.5 text-center text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8A7D72]">
                Order
              </th>

              <th className="w-[60px] px-4 py-3.5">
                <span className="sr-only">Actions</span>
              </th>

            </tr>
          </thead>

          <tbody className="divide-y divide-[#6B3E1E]/7">

            {reels.map((reel) => {
              const isActive = reel.status === "ACTIVE";
              const thumbnail = getThumbnail(reel);
              const instagramUrl = getInstagramUrl(reel);
              const videoUrl = getVideoUrl(reel);
              const productName = getProductName(reel);

              return (
                <tr
                  key={reel.uuid}
                  className="group transition-colors duration-150 hover:bg-[#F8F5F0]/45"
                >

                  {/* Reel */}

                  <td className="px-5 py-4">
                    <div className="flex min-w-0 items-center gap-3">

                      <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-xl border border-[#6B3E1E]/10 bg-[#F8F5F0]">

                        {thumbnail ? (
                          <Image
                            src={thumbnail}
                            alt={reel.title}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <Film
                              size={19}
                              strokeWidth={1.6}
                              className="text-[#6B3E1E]"
                            />
                          </div>
                        )}

                        <div className="absolute bottom-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-black/65 text-white">
                          <Clapperboard size={9} />
                        </div>

                      </div>

                      <div className="min-w-0">

                        <p className="max-w-[260px] truncate text-sm font-semibold text-[#29231F]">
                          {reel.title}
                        </p>

                        {reel.subtitle && (
                          <p className="mt-0.5 max-w-[260px] truncate text-[11px] text-[#8A7D72]">
                            {reel.subtitle}
                          </p>
                        )}

                        <p className="mt-1 text-[10px] text-[#A0958C]">
                          UUID: {reel.uuid}
                        </p>

                      </div>
                    </div>
                  </td>

                  {/* Product */}

                  <td className="px-4 py-4">
                    <div className="flex max-w-[200px] items-center gap-2">

                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F8F5F0]">
                        <Package
                          size={15}
                          strokeWidth={1.6}
                          className="text-[#A66A32]"
                        />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-[#665B53]">
                          {productName}
                        </p>

                        {getProductSlug(reel) && (
                          <p className="mt-0.5 truncate text-[10px] text-[#A0958C]">
                            /{getProductSlug(reel)}
                          </p>
                        )}
                      </div>

                    </div>
                  </td>

                  {/* Instagram */}

                  <td className="px-4 py-4">

                    {instagramUrl ? (
                      <a
                        href={instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(event) => event.stopPropagation()}
                        className="inline-flex max-w-[180px] items-center gap-1.5 rounded-lg bg-[#F8F5F0] px-2.5 py-2 text-[10px] font-medium text-[#665B53] transition-colors hover:bg-[#6B3E1E]/10 hover:text-[#6B3E1E]"
                      >
                        <FaInstagram
                          size={13}
                          strokeWidth={1.7}
                          className="shrink-0"
                        />

                        <span className="truncate">
                          View Instagram
                        </span>

                        <ExternalLink
                          size={11}
                          className="shrink-0"
                        />
                      </a>
                    ) : (
                      <span className="text-[10px] text-[#A0958C]">
                        Not available
                      </span>
                    )}

                    {videoUrl && (
                      <p className="mt-1 text-[10px] text-[#A0958C]">
                        Cloudinary video uploaded
                      </p>
                    )}

                  </td>

                  {/* Status */}

                  <td className="px-4 py-4 text-center">

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                        isActive
                          ? "bg-[#6B3E1E]/8 text-[#6B3E1E]"
                          : "bg-[#F3F0ED] text-[#8A7D72]"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isActive
                            ? "bg-[#6B3E1E]"
                            : "bg-[#A0958C]"
                        }`}
                      />

                      {isActive ? "Active" : "Inactive"}
                    </span>

                  </td>

                  {/* Sort Order */}

                  <td className="px-4 py-4 text-center">
                    <span className="inline-flex items-center rounded-lg bg-[#F8F5F0] px-2.5 py-1.5 text-xs font-medium text-[#665B53]">
                      {getSortOrder(reel)}
                    </span>
                  </td>

                  {/* Actions */}

                  <td className="px-4 py-4 text-right">
                    <ReelActionMenu
                      reel={reel}
                      onView={onView}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onToggleStatus={onToggleStatus}
                    />
                  </td>

                </tr>
              );
            })}

          </tbody>
        </table>
      </div>

      {/* ========================= Mobile List ========================= */}

      <div className="divide-y divide-[#6B3E1E]/7 md:hidden">

        {reels.map((reel) => {
          const isActive = reel.status === "ACTIVE";
          const thumbnail = getThumbnail(reel);
          const instagramUrl = getInstagramUrl(reel);
          const videoUrl = getVideoUrl(reel);

          return (
            <div
              key={reel.uuid}
              className="p-4 transition-colors duration-150 hover:bg-[#F8F5F0]/40"
            >

              {/* Top Row */}

              <div className="flex items-start gap-3">

                <div className="relative h-[76px] w-[58px] shrink-0 overflow-hidden rounded-xl border border-[#6B3E1E]/10 bg-[#F8F5F0]">

                  {thumbnail ? (
                    <Image
                      src={thumbnail}
                      alt={reel.title}
                      fill
                      sizes="58px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Film
                        size={21}
                        strokeWidth={1.6}
                        className="text-[#6B3E1E]"
                      />
                    </div>
                  )}

                </div>

                <div className="min-w-0 flex-1">

                  <div className="flex items-start justify-between gap-2">

                    <div className="min-w-0">

                      <p className="truncate text-sm font-semibold text-[#29231F]">
                        {reel.title}
                      </p>

                      {reel.subtitle && (
                        <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-[#8A7D72]">
                          {reel.subtitle}
                        </p>
                      )}

                      <p className="mt-1 text-[10px] text-[#A0958C]">
                        Order #{getSortOrder(reel)}
                      </p>

                    </div>

                    <ReelActionMenu
                      reel={reel}
                      onView={onView}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onToggleStatus={onToggleStatus}
                    />

                  </div>

                  {/* Meta */}

                  <div className="mt-3 flex flex-wrap items-center gap-2">

                    {/* Product */}

                    <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-[#F8F5F0] px-2.5 py-1.5 text-[10px] font-medium text-[#665B53]">

                      <Package
                        size={12}
                        strokeWidth={1.6}
                        className="shrink-0 text-[#A66A32]"
                      />

                      <span className="max-w-[150px] truncate">
                        {getProductName(reel)}
                      </span>

                    </span>

                    {/* Status */}

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-semibold ${
                        isActive
                          ? "bg-[#6B3E1E]/8 text-[#6B3E1E]"
                          : "bg-[#F3F0ED] text-[#8A7D72]"
                      }`}
                    >

                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isActive
                            ? "bg-[#6B3E1E]"
                            : "bg-[#A0958C]"
                        }`}
                      />

                      {isActive ? "Active" : "Inactive"}

                    </span>

                    {/* Video */}

                    {videoUrl && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F8F5F0] px-2.5 py-1.5 text-[10px] font-medium text-[#665B53]">
                        <Clapperboard
                          size={12}
                          className="text-[#A66A32]"
                        />
                        Video uploaded
                      </span>
                    )}

                    {/* Instagram */}

                    {instagramUrl && (
                      <a
                        href={instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(event) => event.stopPropagation()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#F8F5F0] px-2.5 py-1.5 text-[10px] font-medium text-[#665B53] hover:text-[#6B3E1E]"
                      >
                        <FaInstagram size={12} />
                        Instagram
                        <ArrowUpRight size={11} />
                      </a>
                    )}

                  </div>

                </div>

              </div>

            </div>
          );
        })}

      </div>

      {/* ========================= Empty State ========================= */}

      {reels.length === 0 && (
        <div className="flex min-h-[280px] items-center justify-center px-5 py-10">

          <div className="text-center">

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F8F5F0] text-[#6B3E1E]">
              <Clapperboard
                size={21}
                strokeWidth={1.6}
              />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-[#29231F]">
              No reels found
            </h3>

            <p className="mx-auto mt-1.5 max-w-xs text-xs leading-5 text-[#8A7D72]">
              Reels will appear here once they are added to your store.
            </p>

          </div>

        </div>
      )}

    </div>
  );
}
