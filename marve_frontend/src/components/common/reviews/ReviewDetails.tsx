
"use client";

import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  Star,
  X,
  XCircle,
} from "lucide-react";

import type { UserReviewWithRelations } from "@/src/types/user/review.types";

interface ReviewDetailsProps {
  review: UserReviewWithRelations;
  onClose: () => void;
}

const STATUS_CONFIG = {
  PENDING: {
    label: "Pending Approval",
    className: "bg-amber-50 text-amber-700 border-amber-200",
    icon: Clock,
  },
  APPROVED: {
    label: "Approved",
    className: "bg-green-50 text-green-700 border-green-200",
    icon: CheckCircle2,
  },
  HIDDEN: {
    label: "Hidden",
    className: "bg-red-50 text-red-700 border-red-200",
    icon: XCircle,
  },
};

export default function ReviewDetails({
  review,
  onClose,
}: ReviewDetailsProps) {
  const statusConfig = STATUS_CONFIG[review.status];
  const StatusIcon = statusConfig.icon;

  const reviewDate = new Date(review.createdAt).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  const media = [...(review.media ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order
  );

  const images = media.filter(
    (item) => item.media_type === "IMAGE"
  );

  const videos = media.filter(
    (item) => item.media_type === "VIDEO"
  );

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/55 px-4 py-6 backdrop-blur-[3px] sm:px-6 sm:py-8"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative flex max-h-[calc(100vh-40px)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        {/* HEADER */}
        <div className="flex items-start justify-between border-b border-[#EAE3DC] px-5 py-5 sm:px-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A66A32]">
              Your Feedback
            </p>

            <h2 className="mt-1 text-xl font-semibold text-[#39312B] sm:text-2xl">
              Review Details
            </h2>

            <p className="mt-1 text-sm text-[#8A7D72]">
              Your submitted product review
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[#8A7D72] transition hover:bg-[#F8F5F0] hover:text-[#39312B]"
            aria-label="Close review details"
          >
            <X size={21} />
          </button>
        </div>

        {/* CONTENT */}
        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5 sm:p-7">
          {/* PRODUCT */}
          <div className="rounded-xl border border-[#EAE3DC] bg-[#F8F5F0] p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-[#8A7D72]">
              Product
            </p>

            <h3 className="mt-1 font-semibold text-[#39312B]">
              {review.product?.name ||
                review.orderItem?.productName ||
                "Product"}
            </h3>
          </div>

          {/* STATUS AND DATE */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${statusConfig.className}`}
            >
              <StatusIcon size={14} />
              {statusConfig.label}
            </span>

            <span className="inline-flex items-center gap-2 text-xs text-[#8A7D72]">
              <CalendarDays size={14} />
              {reviewDate}
            </span>
          </div>

          {/* RATING */}
          <div>
            <p className="mb-2 text-sm font-medium text-[#39312B]">
              Your Rating
            </p>

            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  size={23}
                  className={
                    index < review.rating
                      ? "fill-[#D99A35] text-[#D99A35]"
                      : "text-[#D9D1C9]"
                  }
                />
              ))}

              <span className="ml-2 text-sm font-semibold text-[#39312B]">
                {review.rating}/5
              </span>
            </div>
          </div>

          {/* TITLE */}
          {review.title && (
            <div>
              <p className="mb-2 text-sm font-medium text-[#39312B]">
                Review Title
              </p>

              <p className="text-sm font-semibold text-[#6B3E1E]">
                {review.title}
              </p>
            </div>
          )}

          {/* COMMENT */}
          <div>
            <p className="mb-2 text-sm font-medium text-[#39312B]">
              Your Review
            </p>

            <div className="rounded-xl border border-[#EAE3DC] p-4">
              <p className="whitespace-pre-wrap text-sm leading-7 text-[#6B625B]">
                {review.comment}
              </p>
            </div>
          </div>

          {/* IMAGES */}
          {images.length > 0 && (
            <div>
              <p className="mb-3 flex items-center gap-2 text-sm font-medium text-[#39312B]">
                <ImageIcon size={16} />
                Uploaded Images ({images.length})
              </p>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {images.map((item) => (
                  <a
                    key={item.uuid}
                    href={item.media_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="overflow-hidden rounded-xl border border-[#EAE3DC]"
                  >
                    <img
                      src={item.media_url}
                      alt="Review attachment"
                      className="h-32 w-full object-cover transition hover:scale-105"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* VIDEO */}
          {videos.length > 0 && (
            <div>
              <p className="mb-3 text-sm font-medium text-[#39312B]">
                Uploaded Video
              </p>

              {videos.map((item) => (
                <video
                  key={item.uuid}
                  src={item.media_url}
                  controls
                  className="max-h-72 w-full rounded-xl border border-[#EAE3DC] bg-black"
                />
              ))}
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="border-t border-[#EAE3DC] px-5 py-4 sm:px-7">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-[#6B3E1E] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#543017]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
