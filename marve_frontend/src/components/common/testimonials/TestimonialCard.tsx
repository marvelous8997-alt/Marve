
"use client";

import Image from "next/image";
import {
  Quote,
  Star,
} from "lucide-react";

import type {
  UserTestimonial,
} from "@/src/types/user/testimonial.types";

interface TestimonialCardProps {
  testimonial: UserTestimonial;
}

export default function TestimonialCard({
  testimonial,
}: TestimonialCardProps) {
  const customerName =
    testimonial.customer_name || "MARVE Customer";

  const initials = customerName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((name) => name.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const rating = Math.min(
    5,
    Math.max(0, Number(testimonial.rating) || 0)
  );

  return (
    <article className="group flex h-full flex-col rounded-[24px] border border-[#6B3E1E]/10 bg-[#FFF9F2] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#C98A50]/30 hover:shadow-[0_14px_40px_rgba(107,62,30,0.09)] sm:p-6">

      {/* ==================== Top Row ==================== */}

      <div className="flex items-start justify-between gap-4">

        {/* Client */}

        <div className="flex min-w-0 items-center gap-3">

          {/* Avatar */}

          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-[#F8F5F0]">

            {testimonial.customer_image ? (
              <Image
                src={testimonial.customer_image}
                alt={customerName}
                fill
                sizes="48px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-[#6B3E1E]">
                {initials}
              </div>
            )}

          </div>

          {/* Name & Company */}

          <div className="min-w-0">

            <h3 className="truncate text-sm font-semibold text-[#29231F]">
              {customerName}
            </h3>

            {testimonial.customer_company && (
              <p className="mt-1 truncate text-xs text-[#8A7D72]">
                {testimonial.customer_company}
              </p>
            )}

          </div>
        </div>

        {/* Quote Icon */}

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F8F5F0] text-[#C98A50] transition-colors duration-300 group-hover:bg-[#6B3E1E] group-hover:text-white">
          <Quote size={16} strokeWidth={1.6} />
        </div>

      </div>

      {/* ==================== Rating ==================== */}

      <div className="mt-5 flex items-center gap-2">

        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, index) => {
            const filled = index < rating;

            return (
              <Star
                key={index}
                size={14}
                strokeWidth={1.5}
                fill={filled ? "#C98A50" : "transparent"}
                className={
                  filled
                    ? "text-[#C98A50]"
                    : "text-[#C98A50]/30"
                }
              />
            );
          })}
        </div>

        <span className="text-xs font-medium text-[#6B3E1E]">
          {rating.toFixed(1)}
        </span>

      </div>

      {/* ==================== Review ==================== */}

      <div className="mt-4 flex-1">
        <p className="text-sm leading-7 text-[#5F554D]">
          “{testimonial.message}”
        </p>
      </div>

      {/* ==================== Footer ==================== */}

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#6B3E1E]/10 pt-4">

        <div className="min-w-0">
          {testimonial.customer_role && (
            <p className="truncate text-[11px] font-medium text-[#8A7D72]">
              {testimonial.customer_role}
            </p>
          )}
        </div>

        <span className="shrink-0 text-[11px] font-medium text-[#A0958C]">
          MARVE Customer
        </span>

      </div>

    </article>
  );
}
