
"use client";

import { Download, TrendingUp, Loader2 } from "lucide-react";

import type {
  AnalyticsRange,
} from "@/src/types/admin/analytics.types";

/* =========================================================
   TYPES
========================================================= */

interface AnalyticsHeaderProps {
  range: AnalyticsRange;

  startDate?: string;
  endDate?: string;

  onExport: () => void | Promise<void>;

  isExporting?: boolean;
}

/* =========================================================
   PERIOD LABEL HELPER
========================================================= */

const getPeriodLabel = (
  range: AnalyticsRange,
  startDate?: string,
  endDate?: string
): string => {
  switch (range) {
    case "TODAY":
      return "Today";

    case "7D":
      return "Last 7 Days";

    case "30D":
      return "Last 30 Days";

    case "90D":
      return "Last 90 Days";

    case "THIS_YEAR":
      return "This Year";

    case "CUSTOM":
      if (startDate && endDate) {
        const formatDate = (date: string) =>
          new Date(`${date}T00:00:00`).toLocaleDateString(
            "en-IN",
            {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }
          );

        return `${formatDate(startDate)} - ${formatDate(endDate)}`;
      }

      return "Custom Range";

    default:
      return "Last 30 Days";
  }
};

/* =========================================================
   COMPONENT
========================================================= */

export default function AnalyticsHeader({
  range,
  startDate,
  endDate,
  onExport,
  isExporting = false,
}: AnalyticsHeaderProps) {
  const periodLabel = getPeriodLabel(
    range,
    startDate,
    endDate
  );

  return (
    <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      {/* ========================= Left ========================= */}

      <div className="min-w-0">
        {/* Eyebrow */}

        <div className="mb-2 flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#6B3E1E]/10 text-[#6B3E1E]">
            <TrendingUp
              size={15}
              strokeWidth={1.8}
            />
          </span>

          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A0958C]">
            Store Insights
          </span>
        </div>

        {/* Heading */}

        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#29231F] sm:text-[28px]">
          Analytics
        </h1>

        {/* Description */}

        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[#8A7D72]">
          Track your store performance and understand how
          MARVE is growing.
        </p>
      </div>

      {/* ========================= Right ========================= */}

      <div className="flex shrink-0 items-center gap-2">
        {/* Current Period */}

        <div className="hidden items-center rounded-xl border border-[#6B3E1E]/10 bg-white px-3.5 py-2.5 sm:flex">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#A0958C]">
              Period
            </p>

            <p className="mt-0.5 max-w-[180px] truncate text-xs font-medium text-[#665B53]">
              {periodLabel}
            </p>
          </div>
        </div>

        {/* Export */}

        <button
          type="button"
          onClick={() => void onExport()}
          disabled={isExporting}
          className="flex h-10 items-center gap-2 rounded-xl bg-[#6B3E1E] px-3.5 text-xs font-semibold text-white shadow-[0_5px_16px_rgba(107,62,30,0.14)] transition-all duration-200 hover:bg-[#A66A32] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
        >
          {isExporting ? (
            <Loader2
              size={15}
              strokeWidth={1.8}
              className="animate-spin"
            />
          ) : (
            <Download
              size={15}
              strokeWidth={1.8}
            />
          )}

          <span>
            {isExporting ? "Exporting..." : "Export"}
          </span>
        </button>
      </div>
    </section>
  );
}
