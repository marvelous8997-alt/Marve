
"use client";

/* ========================= Props ========================= */

interface ReelSkeletonProps {
  rows?: number;
}

/* ========================= Component ========================= */

export default function ReelSkeleton({
  rows = 6,
}: ReelSkeletonProps) {
  return (
    <div
      className="overflow-hidden rounded-2xl border border-[#6B3E1E]/10 bg-white shadow-[0_4px_18px_rgba(41,35,31,0.035)]"
      aria-label="Loading reels"
      role="status"
    >
      {/* ========================= Desktop Skeleton ========================= */}

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[1000px]">
          {/* Header */}

          <thead>
            <tr className="border-b border-[#6B3E1E]/8 bg-[#F8F5F0]/60">
              {/* Reel */}

              <th className="px-5 py-3.5 text-left">
                <SkeletonLine className="h-2.5 w-16" />
              </th>

              {/* Product */}

              <th className="px-4 py-3.5 text-left">
                <SkeletonLine className="h-2.5 w-16" />
              </th>

              {/* Instagram */}

              <th className="px-4 py-3.5 text-left">
                <SkeletonLine className="h-2.5 w-20" />
              </th>

              {/* Status */}

              <th className="px-4 py-3.5 text-center">
                <SkeletonLine className="mx-auto h-2.5 w-14" />
              </th>

              {/* Order */}

              <th className="px-4 py-3.5 text-center">
                <SkeletonLine className="mx-auto h-2.5 w-12" />
              </th>

              {/* Created */}

              <th className="px-4 py-3.5 text-center">
                <SkeletonLine className="mx-auto h-2.5 w-14" />
              </th>

              {/* Actions */}

              <th className="w-[60px] px-4 py-3.5" />
            </tr>
          </thead>

          {/* Body */}

          <tbody className="divide-y divide-[#6B3E1E]/7">
            {Array.from({ length: rows }).map(
              (_, index) => (
                <DesktopSkeletonRow key={index} />
              ),
            )}
          </tbody>
        </table>
      </div>

      {/* ========================= Mobile Skeleton ========================= */}

      <div className="divide-y divide-[#6B3E1E]/7 md:hidden">
        {Array.from({
          length: Math.min(rows, 5),
        }).map((_, index) => (
          <MobileSkeletonRow key={index} />
        ))}
      </div>
    </div>
  );
}

/* ========================= Desktop Row ========================= */

function DesktopSkeletonRow() {
  return (
    <tr>
      {/* Reel */}

      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <SkeletonBox className="h-14 w-11 shrink-0 rounded-xl" />

          <div className="min-w-0 space-y-2">
            <SkeletonLine className="h-3.5 w-40" />

            <SkeletonLine className="h-2.5 w-32" />

            <SkeletonLine className="h-2.5 w-28" />
          </div>
        </div>
      </td>

      {/* Product */}

      <td className="px-4 py-4">
        <div className="space-y-2">
          <SkeletonLine className="h-2.5 w-28" />

          <SkeletonLine className="h-2.5 w-20" />
        </div>
      </td>

      {/* Instagram */}

      <td className="px-4 py-4">
        <div className="space-y-2">
          <SkeletonLine className="h-2.5 w-32" />

          <SkeletonLine className="h-2.5 w-24" />
        </div>
      </td>

      {/* Status */}

      <td className="px-4 py-4">
        <SkeletonBox className="mx-auto h-6 w-16 rounded-full" />
      </td>

      {/* Order */}

      <td className="px-4 py-4">
        <SkeletonLine className="mx-auto h-3 w-8" />
      </td>

      {/* Created */}

      <td className="px-4 py-4">
        <div className="space-y-2">
          <SkeletonLine className="mx-auto h-2.5 w-20" />

          <SkeletonLine className="mx-auto h-2.5 w-14" />
        </div>
      </td>

      {/* Actions */}

      <td className="px-4 py-4">
        <SkeletonBox className="ml-auto h-8 w-8 rounded-lg" />
      </td>
    </tr>
  );
}

/* ========================= Mobile Row ========================= */

function MobileSkeletonRow() {
  return (
    <div className="p-4">
      <div className="flex items-start gap-3">

        {/* Reel Thumbnail */}

        <SkeletonBox className="h-[76px] w-14 shrink-0 rounded-xl" />

        {/* Content */}

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">

            <div className="min-w-0 flex-1 space-y-2">
              <SkeletonLine className="h-3.5 w-36" />

              <SkeletonLine className="h-2.5 w-28" />

              <SkeletonLine className="h-2.5 w-32" />
            </div>

            {/* Actions */}

            <SkeletonBox className="h-8 w-8 shrink-0 rounded-lg" />
          </div>

          {/* Meta */}

          <div className="mt-3 flex flex-wrap gap-2">

            {/* Product */}

            <SkeletonBox className="h-7 w-24 rounded-lg" />

            {/* Status */}

            <SkeletonBox className="h-7 w-16 rounded-full" />

            {/* Sort Order */}

            <SkeletonBox className="h-7 w-16 rounded-lg" />
          </div>

          {/* Instagram */}

          <div className="mt-3">
            <SkeletonLine className="h-2.5 w-36" />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ========================= Skeleton Helpers ========================= */

function SkeletonBox({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      className={`animate-pulse bg-[#F0EBE5] ${className}`}
      aria-hidden="true"
    />
  );
}

function SkeletonLine({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      className={`animate-pulse rounded-md bg-[#F0EBE5] ${className}`}
      aria-hidden="true"
    />
  );
}
