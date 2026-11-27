
"use client";

import {
  CalendarDays,
  ChevronDown,
  RotateCcw,
  Loader2,
  Search,
} from "lucide-react";

import { useState } from "react";

import type {
  AnalyticsRange,
} from "@/src/types/admin/analytics.types";

/* =========================================================
   TYPES
========================================================= */

interface AnalyticsFiltersProps {
  range: AnalyticsRange;

  startDate: string;
  endDate: string;

  onRangeChange: (range: AnalyticsRange) => void;

  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;

  onApplyCustomDateRange: () => void;

  isLoading?: boolean;
}

/* =========================================================
   CONSTANTS
========================================================= */

const DATE_RANGES: {
  label: string;
  value: AnalyticsRange;
}[] = [
  {
    label: "Today",
    value: "TODAY",
  },
  {
    label: "7 Days",
    value: "7D",
  },
  {
    label: "30 Days",
    value: "30D",
  },
  {
    label: "90 Days",
    value: "90D",
  },
  {
    label: "This Year",
    value: "THIS_YEAR",
  },
  {
    label: "Custom Range",
    value: "CUSTOM",
  },
];

/* =========================================================
   HELPERS
========================================================= */

function getRangeLabel(value: AnalyticsRange) {
  return (
    DATE_RANGES.find((range) => range.value === value)
      ?.label ?? "30 Days"
  );
}

/* =========================================================
   COMPONENT
========================================================= */

export default function AnalyticsFilters({
  range,
  startDate,
  endDate,
  onRangeChange,
  onStartDateChange,
  onEndDateChange,
  onApplyCustomDateRange,
  isLoading = false,
}: AnalyticsFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleRangeChange = (value: AnalyticsRange) => {
    onRangeChange(value);
    setIsOpen(false);
  };

  const handleReset = () => {
    onRangeChange("30D");
    setIsOpen(false);
  };

  const handleApplyCustomRange = () => {
    if (!startDate || !endDate) {
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      return;
    }

    onApplyCustomDateRange();
  };

  const isCustomRange = range === "CUSTOM";

  const isValidCustomRange =
    Boolean(startDate && endDate) &&
    new Date(startDate) <= new Date(endDate);

  return (
    <section className="rounded-2xl border border-[#6B3E1E]/10 bg-white p-3 shadow-[0_4px_18px_rgba(41,35,31,0.035)] sm:p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* ========================= Left ========================= */}

        <div className="flex min-w-0 items-center gap-3">
          {/* Icon */}

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F8F5F0] text-[#6B3E1E]">
            <CalendarDays
              size={18}
              strokeWidth={1.7}
            />
          </div>

          {/* Text */}

          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#29231F]">
              Analytics Period
            </p>

            <p className="mt-0.5 truncate text-[11px] text-[#8A7D72]">
              Choose the time period for your store insights.
            </p>
          </div>
        </div>

        {/* ========================= Right ========================= */}

        <div className="flex w-full items-center gap-2 lg:w-auto">
          {/* Date Range Dropdown */}

          <div className="relative min-w-0 flex-1 lg:w-[190px] lg:flex-none">
            <button
              type="button"
              onClick={() => setIsOpen((current) => !current)}
              aria-haspopup="listbox"
              aria-expanded={isOpen}
              disabled={isLoading}
              className="flex h-10 w-full items-center justify-between gap-3 rounded-xl border border-[#6B3E1E]/10 bg-[#FFF9F2] px-3.5 text-left transition-all duration-200 hover:border-[#C98A50]/40 hover:bg-[#F8F5F0] focus:outline-none focus:ring-2 focus:ring-[#C98A50]/10 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <div className="flex min-w-0 items-center gap-2">
                <CalendarDays
                  size={15}
                  strokeWidth={1.7}
                  className="shrink-0 text-[#8A7D72]"
                />

                <span className="truncate text-xs font-medium text-[#665B53]">
                  {getRangeLabel(range)}
                </span>
              </div>

              <ChevronDown
                size={15}
                strokeWidth={1.7}
                className={`shrink-0 text-[#8A7D72] transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown */}

            {isOpen && (
              <div
                role="listbox"
                className="absolute left-0 right-0 top-[46px] z-30 overflow-hidden rounded-xl border border-[#6B3E1E]/10 bg-white p-1.5 shadow-[0_10px_28px_rgba(41,35,31,0.10)]"
              >
                {DATE_RANGES.map((item) => {
                  const active = range === item.value;

                  return (
                    <button
                      key={item.value}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() =>
                        handleRangeChange(item.value)
                      }
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                        active
                          ? "bg-[#6B3E1E] text-white"
                          : "text-[#665B53] hover:bg-[#F8F5F0] hover:text-[#6B3E1E]"
                      }`}
                    >
                      <span>{item.label}</span>

                      {active && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#C98A50]" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Reset */}

          <button
            type="button"
            onClick={handleReset}
            disabled={isLoading}
            aria-label="Reset analytics period"
            title="Reset period"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#6B3E1E]/10 bg-white text-[#8A7D72] transition-all duration-200 hover:bg-[#F8F5F0] hover:text-[#6B3E1E] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RotateCcw
              size={16}
              strokeWidth={1.7}
            />
          </button>
        </div>
      </div>

      {/* ========================= Quick Filters ========================= */}

      <div className="mt-3 flex gap-1.5 overflow-x-auto border-t border-[#6B3E1E]/10 pt-3 scrollbar-hide">
        {DATE_RANGES.slice(0, 5).map((item) => {
          const active = range === item.value;

          return (
            <button
              key={item.value}
              type="button"
              onClick={() =>
                handleRangeChange(item.value)
              }
              disabled={isLoading}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
                active
                  ? "bg-[#6B3E1E] text-white"
                  : "bg-[#F8F5F0] text-[#8A7D72] hover:bg-[#6B3E1E]/10 hover:text-[#6B3E1E]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* ========================= Custom Date Range ========================= */}

      {isCustomRange && (
        <div className="mt-4 border-t border-[#6B3E1E]/10 pt-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            {/* Start Date */}

            <div className="min-w-0 flex-1">
              <label
                htmlFor="analytics-start-date"
                className="mb-1.5 block text-[11px] font-semibold text-[#665B53]"
              >
                Start Date
              </label>

              <input
                id="analytics-start-date"
                type="date"
                value={startDate}
                max={endDate || undefined}
                onChange={(event) =>
                  onStartDateChange(event.target.value)
                }
                disabled={isLoading}
                className="h-10 w-full rounded-xl border border-[#6B3E1E]/10 bg-[#FFF9F2] px-3 text-xs text-[#665B53] outline-none transition-all focus:border-[#C98A50]/50 focus:ring-2 focus:ring-[#C98A50]/10 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>

            {/* End Date */}

            <div className="min-w-0 flex-1">
              <label
                htmlFor="analytics-end-date"
                className="mb-1.5 block text-[11px] font-semibold text-[#665B53]"
              >
                End Date
              </label>

              <input
                id="analytics-end-date"
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(event) =>
                  onEndDateChange(event.target.value)
                }
                disabled={isLoading}
                className="h-10 w-full rounded-xl border border-[#6B3E1E]/10 bg-[#FFF9F2] px-3 text-xs text-[#665B53] outline-none transition-all focus:border-[#C98A50]/50 focus:ring-2 focus:ring-[#C98A50]/10 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>

            {/* Apply Button */}

            <button
              type="button"
              onClick={handleApplyCustomRange}
              disabled={
                isLoading || !isValidCustomRange
              }
              className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#6B3E1E] px-4 text-xs font-semibold text-white shadow-[0_5px_16px_rgba(107,62,30,0.14)] transition-all duration-200 hover:bg-[#A66A32] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100"
            >
              {isLoading ? (
                <Loader2
                  size={14}
                  className="animate-spin"
                />
              ) : (
                <Search
                  size={14}
                  strokeWidth={1.8}
                />
              )}

              <span>
                {isLoading ? "Applying..." : "Apply"}
              </span>
            </button>
          </div>

          {/* Validation Message */}

          {startDate &&
            endDate &&
            new Date(startDate) > new Date(endDate) && (
              <p className="mt-2 text-[11px] font-medium text-red-500">
                End date must be after or equal to start date.
              </p>
            )}
        </div>
      )}
    </section>
  );
}
