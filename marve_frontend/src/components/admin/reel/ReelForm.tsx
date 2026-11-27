
"use client";

import {
  ChangeEvent,
  FormEvent,
  useEffect,
  useState,
} from "react";

import {
  Clapperboard,
  ExternalLink,
  Film,
  ImagePlus,
  Loader2,
  Package,
  Save,
  Upload,
  Video,
  X,
} from "lucide-react";
import {
  FaInstagram,
} from "react-icons/fa";

import type { Reel, ReelProductInfo } from "@/src/types/admin/reel.types";

/* ========================= Types ========================= */

export interface ReelFormData {
  title: string;
  subtitle: string;
  instagramUrl: string;
  productId: number | "";
  video: File | null;
  thumbnail: File | null;
  existingVideoUrl?: string | null;
  existingThumbnailUrl?: string | null;
  status: "ACTIVE" | "INACTIVE";
  sortOrder: number | "";
}

interface ReelFormProps {
  reel?: Reel | null;

  products?: ReelProductInfo[];

  onSubmit?: (data: ReelFormData) => void;
  onCancel?: () => void;

  isSubmitting?: boolean;
}

/* ========================= Helpers ========================= */

type ReelWithRelations = Reel & {
  product?: {
    id?: number;
    uuid?: string;
    name?: string;
    slug?: string;
    status?: "ACTIVE" | "INACTIVE";
  } | null;
};

function getReelVideoUrl(reel?: Reel | null) {
  return reel?.videoUrl ?? reel?.video_url ?? null;
}

function getReelThumbnailUrl(reel?: Reel | null) {
  return reel?.thumbnailUrl ?? reel?.thumbnail_url ?? null;
}

function getReelInstagramUrl(reel?: Reel | null) {
  return reel?.instagramUrl ?? reel?.instagram_url ?? "";
}

function getReelProductId(reel?: Reel | null) {
  return reel?.productId ?? reel?.product_id ?? "";
}

function getReelSortOrder(reel?: Reel | null) {
  return reel?.sortOrder ?? reel?.sort_order ?? 0;
}

function isValidInstagramReelUrl(value: string) {
  try {
    const url = new URL(value);

    const allowedHosts = [
      "instagram.com",
      "www.instagram.com",
      "m.instagram.com",
    ];

    const validPath =
      /^\/(?:reel|reels|p)\/[A-Za-z0-9_-]+\/?$/i;

    return (
      url.protocol === "https:" &&
      allowedHosts.includes(url.hostname.toLowerCase()) &&
      validPath.test(url.pathname)
    );
  } catch {
    return false;
  }
}

/* ========================= Component ========================= */

export default function ReelForm({
  reel,
  products = [],
  onSubmit,
  onCancel,
  isSubmitting = false,
}: ReelFormProps) {
  const isEditMode = Boolean(reel);

  const reelRecord = reel as ReelWithRelations | null | undefined;

  /* ========================= State ========================= */

  const [formData, setFormData] = useState<ReelFormData>({
    title: reel?.title ?? "",
    subtitle: reel?.subtitle ?? "",
    instagramUrl: getReelInstagramUrl(reel),
    productId: getReelProductId(reel),
    video: null,
    thumbnail: null,
    existingVideoUrl: getReelVideoUrl(reel),
    existingThumbnailUrl: getReelThumbnailUrl(reel),
    status: reel?.status ?? "ACTIVE",
    sortOrder: getReelSortOrder(reel),
  });

  const [videoPreview, setVideoPreview] = useState<string | null>(
    () => getReelVideoUrl(reel),
  );

  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(
    () => getReelThumbnailUrl(reel),
  );

  const [instagramUrlError, setInstagramUrlError] = useState("");

  const [videoError, setVideoError] = useState("");

  const [thumbnailError, setThumbnailError] = useState("");

  /* ========================= Sync Edit Data ========================= */

  useEffect(() => {
    const existingVideoUrl = getReelVideoUrl(reel);
    const existingThumbnailUrl = getReelThumbnailUrl(reel);

    setFormData({
      title: reel?.title ?? "",
      subtitle: reel?.subtitle ?? "",
      instagramUrl: getReelInstagramUrl(reel),
      productId: getReelProductId(reel),
      video: null,
      thumbnail: null,
      existingVideoUrl,
      existingThumbnailUrl,
      status: reel?.status ?? "ACTIVE",
      sortOrder: getReelSortOrder(reel),
    });

    setVideoPreview(existingVideoUrl);
    setThumbnailPreview(existingThumbnailUrl);

    setInstagramUrlError("");
    setVideoError("");
    setThumbnailError("");
  }, [reel]);

  /* ========================= Preview Cleanup ========================= */

  useEffect(() => {
    if (!videoPreview?.startsWith("blob:")) return;

    return () => {
      URL.revokeObjectURL(videoPreview);
    };
  }, [videoPreview]);

  useEffect(() => {
    if (!thumbnailPreview?.startsWith("blob:")) return;

    return () => {
      URL.revokeObjectURL(thumbnailPreview);
    };
  }, [thumbnailPreview]);

  /* ========================= Product Selection ========================= */

  const selectedProduct = products.find(
    (product) => String(product.id) === String(formData.productId),
  );

  /* ========================= Basic Field Changes ========================= */

  const handleFieldChange = (
    field: keyof ReelFormData,
    value: string | number | File | null,
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  /* ========================= Instagram URL Validation ========================= */

  const handleInstagramUrlChange = (value: string) => {
    setFormData((previous) => ({
      ...previous,
      instagramUrl: value,
    }));

    if (!value.trim()) {
      setInstagramUrlError("");
      return;
    }

    if (!isValidInstagramReelUrl(value.trim())) {
      setInstagramUrlError(
        "Please enter a valid Instagram Reel URL.",
      );
    } else {
      setInstagramUrlError("");
    }
  };

  /* ========================= Video Change ========================= */

  const handleVideoChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "video/mp4",
      "video/webm",
      "video/quicktime",
    ];

    if (!allowedTypes.includes(file.type)) {
      setVideoError("Please select an MP4, WebM, or MOV video.");
      event.target.value = "";
      return;
    }

    const maxSize = 100 * 1024 * 1024;

    if (file.size > maxSize) {
      setVideoError("Video size must not exceed 100 MB.");
      event.target.value = "";
      return;
    }

    setVideoError("");

    const previewUrl = URL.createObjectURL(file);

    setFormData((previous) => ({
      ...previous,
      video: file,
    }));

    setVideoPreview(previewUrl);

    event.target.value = "";
  };

  /* ========================= Cancel Video Replacement ========================= */

  const handleCancelVideoReplacement = () => {
    setFormData((previous) => ({
      ...previous,
      video: null,
    }));

    setVideoPreview(formData.existingVideoUrl ?? null);
    setVideoError("");
  };

  /* ========================= Thumbnail Change ========================= */

  const handleThumbnailChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setThumbnailError("Please select a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    const maxSize = 10 * 1024 * 1024;

    if (file.size > maxSize) {
      setThumbnailError("Thumbnail size must not exceed 10 MB.");
      event.target.value = "";
      return;
    }

    setThumbnailError("");

    const previewUrl = URL.createObjectURL(file);

    setFormData((previous) => ({
      ...previous,
      thumbnail: file,
    }));

    setThumbnailPreview(previewUrl);

    event.target.value = "";
  };

  /* ========================= Cancel Thumbnail Replacement ========================= */

  const handleCancelThumbnailReplacement = () => {
    setFormData((previous) => ({
      ...previous,
      thumbnail: null,
    }));

    setThumbnailPreview(formData.existingThumbnailUrl ?? null);
    setThumbnailError("");
  };

  /* ========================= Submit ========================= */

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setInstagramUrlError("");
    setVideoError("");

    const title = formData.title.trim();
    const instagramUrl = formData.instagramUrl.trim();

    if (!title) return;

    if (!instagramUrl || !isValidInstagramReelUrl(instagramUrl)) {
      setInstagramUrlError(
        "Please enter a valid Instagram Reel URL.",
      );
      return;
    }

    if (!formData.productId) return;

    if (!isEditMode && !formData.video) {
      setVideoError("Please upload a video for this Reel.");
      return;
    }

    if (formData.sortOrder === "" || Number(formData.sortOrder) < 0) {
      return;
    }

    onSubmit?.({
      ...formData,
      title,
      subtitle: formData.subtitle.trim(),
      instagramUrl,
      productId: Number(formData.productId),
      sortOrder: Number(formData.sortOrder),
    });
  };

  /* ========================= Render ========================= */

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      {/* ========================= Basic Information ========================= */}

      <section className="rounded-2xl border border-[#6B3E1E]/10 bg-white p-4 sm:p-5">

        <div className="mb-5">
          <h3 className="text-sm font-semibold text-[#29231F]">
            Basic Information
          </h3>

          <p className="mt-1 text-[11px] leading-5 text-[#8A7D72]">
            Add a title and subtitle to describe your Instagram Reel.
          </p>
        </div>

        <div className="space-y-4">

          {/* Title */}

          <div>
            <label
              htmlFor="reel-title"
              className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#665B53]"
            >
              Reel Title
            </label>

            <input
              id="reel-title"
              type="text"
              value={formData.title}
              onChange={(event) =>
                handleFieldChange("title", event.target.value)
              }
              placeholder="e.g. Elegant Crystal Collection"
              maxLength={150}
              required
              disabled={isSubmitting}
              className="h-11 w-full rounded-xl border border-[#6B3E1E]/10 bg-[#F8F5F0]/45 px-3.5 text-xs font-medium text-[#39312B] outline-none placeholder:text-[#A0958C] transition-all duration-200 focus:border-[#6B3E1E]/30 focus:bg-white focus:ring-2 focus:ring-[#6B3E1E]/8 disabled:cursor-not-allowed disabled:opacity-60"
            />

            <p className="mt-1.5 text-right text-[10px] text-[#A0958C]">
              {formData.title.length}/150
            </p>
          </div>

          {/* Subtitle */}

          <div>
            <label
              htmlFor="reel-subtitle"
              className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#665B53]"
            >
              Subtitle
              <span className="ml-1 font-normal normal-case tracking-normal text-[#A0958C]">
                (Optional)
              </span>
            </label>

            <textarea
              id="reel-subtitle"
              value={formData.subtitle}
              onChange={(event) =>
                handleFieldChange("subtitle", event.target.value)
              }
              placeholder="Add a short description for this Reel..."
              rows={3}
              maxLength={255}
              disabled={isSubmitting}
              className="w-full resize-none rounded-xl border border-[#6B3E1E]/10 bg-[#F8F5F0]/45 px-3.5 py-3 text-xs font-medium leading-5 text-[#39312B] outline-none placeholder:text-[#A0958C] transition-all duration-200 focus:border-[#6B3E1E]/30 focus:bg-white focus:ring-2 focus:ring-[#6B3E1E]/8 disabled:cursor-not-allowed disabled:opacity-60"
            />

            <p className="mt-1.5 text-right text-[10px] text-[#A0958C]">
              {formData.subtitle.length}/255
            </p>
          </div>

        </div>
      </section>

      {/* ========================= Instagram Reel URL ========================= */}

      <section className="rounded-2xl border border-[#6B3E1E]/10 bg-white p-4 sm:p-5">

        <div className="mb-5 flex items-start gap-3">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#6B3E1E]/8 text-[#6B3E1E]">
            <FaInstagram size={19} strokeWidth={1.7} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#29231F]">
              Instagram Reel
            </h3>

            <p className="mt-1 text-[11px] leading-5 text-[#8A7D72]">
              Add the original Instagram Reel URL. Customers can open it from the Reel on your storefront.
            </p>
          </div>

        </div>

        <label
          htmlFor="reel-instagram-url"
          className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#665B53]"
        >
          Instagram Reel URL
        </label>

        <input
          id="reel-instagram-url"
          type="url"
          value={formData.instagramUrl}
          onChange={(event) =>
            handleInstagramUrlChange(event.target.value)
          }
          placeholder="https://www.instagram.com/reel/..."
          required
          disabled={isSubmitting}
          aria-invalid={Boolean(instagramUrlError)}
          className={`h-11 w-full rounded-xl border bg-[#F8F5F0]/45 px-3.5 text-xs font-medium text-[#39312B] outline-none placeholder:text-[#A0958C] transition-all duration-200 focus:bg-white focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${
            instagramUrlError
              ? "border-red-300 focus:border-red-400 focus:ring-red-100"
              : "border-[#6B3E1E]/10 focus:border-[#6B3E1E]/30 focus:ring-[#6B3E1E]/8"
          }`}
        />

        {instagramUrlError ? (
          <p className="mt-2 text-[10px] font-medium text-red-600">
            {instagramUrlError}
          </p>
        ) : (
          <p className="mt-2 flex items-center gap-1.5 text-[10px] leading-5 text-[#A0958C]">
            <ExternalLink size={11} />
            Use a valid Instagram Reel URL.
          </p>
        )}

      </section>

      {/* ========================= Product Selection ========================= */}

      <section className="rounded-2xl border border-[#6B3E1E]/10 bg-white p-4 sm:p-5">

        <div className="mb-5 flex items-start gap-3">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#6B3E1E]/8 text-[#6B3E1E]">
            <Package size={18} strokeWidth={1.7} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#29231F]">
              Linked Product
            </h3>

            <p className="mt-1 text-[11px] leading-5 text-[#8A7D72]">
              Select the product customers can visit using the Shop Now button.
            </p>
          </div>

        </div>

        <label
          htmlFor="reel-product"
          className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#665B53]"
        >
          Select Product
        </label>

        <select
          id="reel-product"
          value={formData.productId}
          onChange={(event) =>
            handleFieldChange(
              "productId",
              event.target.value === ""
                ? ""
                : Number(event.target.value),
            )
          }
          required
          disabled={isSubmitting}
          className="h-11 w-full appearance-none rounded-xl border border-[#6B3E1E]/10 bg-[#F8F5F0]/45 px-3.5 text-xs font-medium text-[#39312B] outline-none transition-all duration-200 focus:border-[#6B3E1E]/30 focus:bg-white focus:ring-2 focus:ring-[#6B3E1E]/8 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <option value="">
            Select a product
          </option>

          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name}
              {product.status === "INACTIVE" ? " (Inactive)" : ""}
            </option>
          ))}
        </select>

        {products.length === 0 && (
          <p className="mt-2 text-[10px] leading-5 text-amber-700">
            No products are available. Load products before creating a Reel.
          </p>
        )}

        {selectedProduct && (
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-[#F8F5F0] p-3">

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#6B3E1E]">
              <Package size={16} strokeWidth={1.7} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-semibold text-[#39312B]">
                {selectedProduct.name}
              </p>

              <p className="mt-0.5 text-[10px] text-[#A0958C]">
                {selectedProduct.slug}
              </p>
            </div>

            {selectedProduct.status === "ACTIVE" && (
              <span className="rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-semibold text-emerald-700">
                Active
              </span>
            )}

          </div>
        )}

      </section>

      {/* ========================= Reel Video ========================= */}

      <section className="rounded-2xl border border-[#6B3E1E]/10 bg-white p-4 sm:p-5">

        <div className="mb-5 flex items-start justify-between gap-3">

          <div className="flex items-start gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#6B3E1E]/8 text-[#6B3E1E]">
              <Video size={19} strokeWidth={1.7} />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#29231F]">
                Reel Video
              </h3>

              <p className="mt-1 text-[11px] leading-5 text-[#8A7D72]">
                Upload the video that will play on your MARVE storefront.
              </p>
            </div>

          </div>

          <span className="shrink-0 rounded-full bg-[#F8F5F0] px-3 py-1.5 text-[10px] font-semibold text-[#6B3E1E]">
            Required
          </span>

        </div>

        {videoPreview ? (
          <div className="overflow-hidden rounded-xl border border-[#6B3E1E]/10 bg-[#F8F5F0]">

            <video
              key={videoPreview}
              src={videoPreview}
              controls
              playsInline
              preload="metadata"
              className="max-h-[360px] w-full bg-black object-contain"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 p-3">

              <p className="min-w-0 flex-1 text-[10px] leading-5 text-[#8A7D72]">
                {formData.video
                  ? `Selected: ${formData.video.name}`
                  : "Current Reel video"}
              </p>

              {formData.video && (
                <button
                  type="button"
                  onClick={handleCancelVideoReplacement}
                  disabled={isSubmitting}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#6B3E1E]/10 bg-white px-3 text-[10px] font-semibold text-[#665B53] transition-colors hover:bg-[#F8F5F0] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <X size={12} />
                  Cancel Replacement
                </button>
              )}

            </div>

          </div>
        ) : (
          <div className="flex min-h-[170px] items-center justify-center rounded-xl border border-dashed border-[#6B3E1E]/15 bg-[#F8F5F0]/50">

            <div className="px-4 text-center">

              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#A66A32]">
                <Clapperboard size={21} strokeWidth={1.5} />
              </div>

              <p className="mt-3 text-xs font-semibold text-[#665B53]">
                No Reel video selected
              </p>

              <p className="mt-1 text-[10px] leading-5 text-[#A0958C]">
                Upload an MP4, WebM, or MOV video.
              </p>

            </div>

          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3">

          <label
            htmlFor="reel-video"
            className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#6B3E1E]/10 bg-white px-3.5 text-xs font-semibold text-[#6B3E1E] transition-all hover:border-[#6B3E1E]/20 hover:bg-[#F8F5F0] ${
              isSubmitting
                ? "pointer-events-none opacity-60"
                : ""
            }`}
          >
            <Upload size={14} strokeWidth={1.8} />

            {videoPreview ? "Replace Video" : "Upload Video"}
          </label>

          <input
            id="reel-video"
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            onChange={handleVideoChange}
            disabled={isSubmitting}
            className="sr-only"
          />

          <p className="text-[10px] leading-5 text-[#A0958C]">
            MP4, WebM or MOV. Maximum 100 MB.
          </p>

        </div>

        {videoError && (
          <p className="mt-2 text-[10px] font-medium text-red-600">
            {videoError}
          </p>
        )}

        {!isEditMode && (
          <p className="mt-2 text-[10px] leading-5 text-[#A0958C]">
            A video is required when creating a new Reel.
          </p>
        )}

      </section>

      {/* ========================= Thumbnail ========================= */}

      <section className="rounded-2xl border border-[#6B3E1E]/10 bg-white p-4 sm:p-5">

        <div className="mb-5 flex items-start gap-3">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#6B3E1E]/8 text-[#6B3E1E]">
            <ImagePlus size={19} strokeWidth={1.7} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#29231F]">
              Reel Thumbnail
            </h3>

            <p className="mt-1 text-[11px] leading-5 text-[#8A7D72]">
              Add an optional thumbnail image for your Reel.
            </p>
          </div>

        </div>

        {thumbnailPreview ? (
          <div className="overflow-hidden rounded-xl border border-[#6B3E1E]/10 bg-[#F8F5F0]">

            <img
              src={thumbnailPreview}
              alt="Reel thumbnail preview"
              className="max-h-[280px] w-full object-contain"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 p-3">

              <p className="min-w-0 flex-1 text-[10px] leading-5 text-[#8A7D72]">
                {formData.thumbnail
                  ? `Selected: ${formData.thumbnail.name}`
                  : "Current Reel thumbnail"}
              </p>

              {formData.thumbnail && (
                <button
                  type="button"
                  onClick={handleCancelThumbnailReplacement}
                  disabled={isSubmitting}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#6B3E1E]/10 bg-white px-3 text-[10px] font-semibold text-[#665B53] transition-colors hover:bg-[#F8F5F0] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <X size={12} />
                  Cancel Replacement
                </button>
              )}

            </div>

          </div>
        ) : (
          <div className="flex min-h-[140px] items-center justify-center rounded-xl border border-dashed border-[#6B3E1E]/15 bg-[#F8F5F0]/50">

            <div className="px-4 text-center">

              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#A66A32]">
                <ImagePlus size={19} strokeWidth={1.5} />
              </div>

              <p className="mt-3 text-xs font-semibold text-[#665B53]">
                No thumbnail selected
              </p>

              <p className="mt-1 text-[10px] text-[#A0958C]">
                Thumbnail upload is optional.
              </p>

            </div>

          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3">

          <label
            htmlFor="reel-thumbnail"
            className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#6B3E1E]/10 bg-white px-3.5 text-xs font-semibold text-[#6B3E1E] transition-all hover:border-[#6B3E1E]/20 hover:bg-[#F8F5F0] ${
              isSubmitting
                ? "pointer-events-none opacity-60"
                : ""
            }`}
          >
            <Upload size={14} strokeWidth={1.8} />

            {thumbnailPreview ? "Replace Thumbnail" : "Upload Thumbnail"}
          </label>

          <input
            id="reel-thumbnail"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleThumbnailChange}
            disabled={isSubmitting}
            className="sr-only"
          />

          <p className="text-[10px] leading-5 text-[#A0958C]">
            JPG, PNG or WebP. Maximum 10 MB.
          </p>

        </div>

        {thumbnailError && (
          <p className="mt-2 text-[10px] font-medium text-red-600">
            {thumbnailError}
          </p>
        )}

      </section>

      {/* ========================= Display Settings ========================= */}

      <section className="rounded-2xl border border-[#6B3E1E]/10 bg-white p-4 sm:p-5">

        <div className="mb-5">
          <h3 className="text-sm font-semibold text-[#29231F]">
            Display Settings
          </h3>

          <p className="mt-1 text-[11px] leading-5 text-[#8A7D72]">
            Control Reel availability and its display order on your storefront.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

          {/* Status */}

          <div>
            <label
              htmlFor="reel-status"
              className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#665B53]"
            >
              Status
            </label>

            <select
              id="reel-status"
              value={formData.status}
              onChange={(event) =>
                handleFieldChange(
                  "status",
                  event.target.value as "ACTIVE" | "INACTIVE",
                )
              }
              disabled={isSubmitting}
              className="h-11 w-full appearance-none rounded-xl border border-[#6B3E1E]/10 bg-[#F8F5F0]/45 px-3.5 text-xs font-medium text-[#39312B] outline-none transition-all duration-200 focus:border-[#6B3E1E]/30 focus:bg-white focus:ring-2 focus:ring-[#6B3E1E]/8 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          {/* Sort Order */}

          <div>
            <label
              htmlFor="reel-sort-order"
              className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#665B53]"
            >
              Sort Order
            </label>

            <input
              id="reel-sort-order"
              type="number"
              min={0}
              step={1}
              value={formData.sortOrder}
              onChange={(event) =>
                handleFieldChange(
                  "sortOrder",
                  event.target.value === ""
                    ? ""
                    : Math.max(0, Number(event.target.value)),
                )
              }
              disabled={isSubmitting}
              className="h-11 w-full rounded-xl border border-[#6B3E1E]/10 bg-[#F8F5F0]/45 px-3.5 text-xs font-medium text-[#39312B] outline-none transition-all duration-200 focus:border-[#6B3E1E]/30 focus:bg-white focus:ring-2 focus:ring-[#6B3E1E]/8 disabled:cursor-not-allowed disabled:opacity-60"
            />

            <p className="mt-1.5 text-[10px] text-[#A0958C]">
              Lower numbers appear first.
            </p>
          </div>

        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#F8F5F0] px-3.5 py-3">

          <Film
            size={14}
            strokeWidth={1.7}
            className="mt-0.5 shrink-0 text-[#A66A32]"
          />

          <p className="text-[10px] leading-5 text-[#8A7D72]">
            Only active Reels are intended to appear on the storefront.
            Sort order controls their display sequence.
          </p>

        </div>

      </section>

      {/* ========================= Actions ========================= */}

      <div className="flex flex-col-reverse gap-2 border-t border-[#6B3E1E]/8 pt-4 sm:flex-row sm:items-center sm:justify-end">

        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="inline-flex h-10 items-center justify-center rounded-xl border border-[#6B3E1E]/10 bg-white px-4 text-xs font-semibold text-[#665B53] transition-all duration-200 hover:bg-[#F8F5F0] hover:text-[#6B3E1E] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={
            isSubmitting ||
            !formData.title.trim() ||
            !formData.instagramUrl.trim() ||
            !isValidInstagramReelUrl(formData.instagramUrl.trim()) ||
            !formData.productId ||
            (!isEditMode && !formData.video) ||
            formData.sortOrder === ""
          }
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#6B3E1E] px-4 text-xs font-semibold text-white shadow-[0_5px_16px_rgba(107,62,30,0.14)] transition-all duration-200 hover:bg-[#A66A32] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2
                size={14}
                strokeWidth={1.9}
                className="animate-spin"
              />

              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save size={14} strokeWidth={1.9} />

              <span>
                {isEditMode ? "Update Reel" : "Create Reel"}
              </span>
            </>
          )}
        </button>

      </div>

    </form>
  );
}
