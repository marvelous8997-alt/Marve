
"use client";

import {
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import {
  Star,
  ImagePlus,
  Video,
  X,
  Loader2,
  Send,
} from "lucide-react";

import useReview from "@/src/hooks/user/useReview";

import {
  createReviewSchema,
  MAX_REVIEW_IMAGES,
  MAX_REVIEW_VIDEO,
} from "@/src/validations/user/review.validation";

/* =========================
   Props
========================= */

interface ReviewFormProps {
  orderItemUuid: string;
  productName: string;
  onClose: () => void;
  onSuccess?: () => void;
}

/* =========================
   Component
========================= */

export default function ReviewForm({
  orderItemUuid,
  productName,
  onClose,
  onSuccess,
}: ReviewFormProps) {
  const { submitReview, isSubmitting } = useReview();

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");

  const [images, setImages] = useState<File[]>([]);
  const [video, setVideo] = useState<File | null>(null);

  const [error, setError] = useState<string | null>(null);

  /* =========================
     Image Selection
  ========================= */

  const handleImageChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFiles = Array.from(
      event.target.files || []
    );

    setError(null);

    if (images.length + selectedFiles.length > MAX_REVIEW_IMAGES) {
      setError(
        `You can upload a maximum of ${MAX_REVIEW_IMAGES} images.`
      );

      event.target.value = "";
      return;
    }

    setImages((previousImages) => [
      ...previousImages,
      ...selectedFiles,
    ]);

    event.target.value = "";
  };

  /* =========================
     Remove Image
  ========================= */

  const handleRemoveImage = (index: number) => {
    setImages((previousImages) =>
      previousImages.filter((_, i) => i !== index)
    );

    setError(null);
  };

  /* =========================
     Video Selection
  ========================= */

  const handleVideoChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFile = event.target.files?.[0];

    setError(null);

    if (!selectedFile) {
      return;
    }

    setVideo(selectedFile);
    event.target.value = "";
  };

  /* =========================
     Remove Video
  ========================= */

  const handleRemoveVideo = () => {
    setVideo(null);
    setError(null);

    if (videoInputRef.current) {
      videoInputRef.current.value = "";
    }
  };

  /* =========================
     Submit Review
  ========================= */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError(null);

    const validationResult = createReviewSchema.safeParse({
      orderItemUuid,
      rating,
      title,
      comment,
      images,
      video,
    });

    if (!validationResult.success) {
      setError(
        validationResult.error.issues[0]?.message ||
          "Please check your review details."
      );

      return;
    }

    const result = await submitReview(
      {
        orderItemUuid,
        rating,
        title: title.trim() || undefined,
        comment: comment.trim(),
      },
      {
        images,
        video,
      }
    );

    if (result) {
      onSuccess?.();
      onClose();
    }
  };

  /* =========================
     Render
  ========================= */


  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/55 px-4 py-5 backdrop-blur-[3px] sm:px-6 sm:py-8"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      {/* Review Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-modal-title"
        className="relative flex max-h-[calc(100vh-40px)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-[0_25px_80px_rgba(0,0,0,0.28)] sm:max-h-[calc(100vh-64px)] sm:rounded-3xl"
      >
        {/* Modal Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#EEE8E2] px-5 py-5 sm:px-7">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A66A32]">
              Share Your Experience
            </p>

            <h2
              id="review-modal-title"
              className="mt-1 text-xl font-semibold text-[#39312B] sm:text-2xl"
            >
              Write a Review
            </h2>

            <p className="mt-1 text-xs text-[#8A7D72]">
              Let others know what you think about this product.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close review form"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F8F5F0] text-[#6B3E1E] transition hover:bg-[#F1E2D1] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Form Content */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7">
          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            {/* Product Name */}
            <div className="rounded-xl bg-[#F8F5F0] p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-[#A66A32]">
                Reviewing product
              </p>

              <h4 className="mt-1 text-sm font-semibold text-[#39312B]">
                {productName}
              </h4>
            </div>

            {/* Rating */}
            <div>
              <label className="block text-sm font-semibold text-[#39312B]">
                Your Rating <span className="text-red-500">*</span>
              </label>

              <div className="mt-3 flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((value) => {
                  const activeRating = hoverRating || rating;
                  const isActive = value <= activeRating;

                  return (
                    <button
                      key={value}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setRating(value)}
                      onMouseEnter={() => setHoverRating(value)}
                      onMouseLeave={() => setHoverRating(0)}
                      aria-label={`Rate ${value} out of 5 stars`}
                      aria-pressed={rating === value}
                      className="rounded-md transition hover:scale-110 disabled:cursor-not-allowed"
                    >
                      <Star
                        size={30}
                        strokeWidth={1.7}
                        className={
                          isActive
                            ? "fill-[#D69B35] text-[#D69B35]"
                            : "text-[#CFC5BA]"
                        }
                      />
                    </button>
                  );
                })}

                <span className="ml-2 text-xs font-medium text-[#8A7D72]">
                  {rating > 0 ? `${rating}/5` : "Select rating"}
                </span>
              </div>
            </div>

            {/* Review Title */}
            <div>
              <label
                htmlFor="review-title"
                className="block text-sm font-semibold text-[#39312B]"
              >
                Review Title
                <span className="ml-1 text-xs font-normal text-[#A0958C]">
                  (Optional)
                </span>
              </label>

              <input
                id="review-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Give your review a title"
                maxLength={255}
                disabled={isSubmitting}
                className="mt-2 w-full rounded-xl border border-[#EAE3DC] bg-white px-4 py-3 text-sm text-[#39312B] outline-none transition placeholder:text-[#A0958C] focus:border-[#A66A32] focus:ring-2 focus:ring-[#A66A32]/15 disabled:opacity-60"
              />

              <p className="mt-1 text-right text-xs text-[#A0958C]">
                {title.length}/255
              </p>
            </div>

            {/* Review Comment */}
            <div>
              <label
                htmlFor="review-comment"
                className="block text-sm font-semibold text-[#39312B]"
              >
                Your Experience <span className="text-red-500">*</span>
              </label>

              <textarea
                id="review-comment"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Tell us about your experience with this product..."
                rows={5}
                maxLength={5000}
                disabled={isSubmitting}
                className="mt-2 w-full resize-y rounded-xl border border-[#EAE3DC] bg-white px-4 py-3 text-sm leading-6 text-[#39312B] outline-none transition placeholder:text-[#A0958C] focus:border-[#A66A32] focus:ring-2 focus:ring-[#A66A32]/15 disabled:opacity-60"
              />

              <p className="mt-1 text-right text-xs text-[#A0958C]">
                {comment.length}/5000
              </p>
            </div>

            {/* Image Upload */}
            <div>
              <div className="flex items-center justify-between gap-3">
                <label className="text-sm font-semibold text-[#39312B]">
                  Add Photos
                </label>

                <span className="text-xs text-[#8A7D72]">
                  Maximum {MAX_REVIEW_IMAGES} images
                </span>
              </div>

              <input
                ref={imageInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImageChange}
                disabled={
                  isSubmitting ||
                  images.length >= MAX_REVIEW_IMAGES
                }
                className="hidden"
              />

              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                disabled={
                  isSubmitting ||
                  images.length >= MAX_REVIEW_IMAGES
                }
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#CDB9A5] bg-[#F8F5F0] px-4 py-4 text-sm font-medium text-[#6B3E1E] transition hover:bg-[#F5EADF] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ImagePlus size={19} />
                Upload Images
              </button>

              {images.length > 0 && (
                <div className="mt-3 space-y-2">
                  {images.map((file, index) => (
                    <div
                      key={`${file.name}-${index}`}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#EEE8E2] px-3 py-2"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <ImagePlus
                          size={16}
                          className="shrink-0 text-[#A66A32]"
                        />

                        <span className="truncate text-xs text-[#665B53]">
                          {file.name}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        disabled={isSubmitting}
                        aria-label={`Remove ${file.name}`}
                        className="shrink-0 rounded-md p-1 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <p className="mt-2 text-xs text-[#A0958C]">
                JPG, PNG or WEBP. Maximum 10 MB per image.
              </p>
            </div>

            {/* Video Upload */}
            <div>
              <div className="flex items-center justify-between gap-3">
                <label className="text-sm font-semibold text-[#39312B]">
                  Add Video
                </label>

                <span className="text-xs text-[#8A7D72]">
                  Maximum {MAX_REVIEW_VIDEO} video
                </span>
              </div>

              <input
                ref={videoInputRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                onChange={handleVideoChange}
                disabled={isSubmitting || !!video}
                className="hidden"
              />

              {!video ? (
                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  disabled={isSubmitting}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#CDB9A5] bg-[#F8F5F0] px-4 py-4 text-sm font-medium text-[#6B3E1E] transition hover:bg-[#F5EADF] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Video size={19} />
                  Upload Video
                </button>
              ) : (
                <div className="mt-2 flex items-center justify-between gap-3 rounded-lg border border-[#EEE8E2] px-3 py-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <Video
                      size={18}
                      className="shrink-0 text-[#A66A32]"
                    />

                    <span className="truncate text-xs text-[#665B53]">
                      {video.name}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleRemoveVideo}
                    disabled={isSubmitting}
                    aria-label="Remove video"
                    className="shrink-0 rounded-md p-1 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              <p className="mt-2 text-xs text-[#A0958C]">
                MP4, WEBM or MOV. Maximum 50 MB.
              </p>
            </div>

            {/* Validation Error */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col-reverse gap-3 border-t border-[#EEE8E2] pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="rounded-xl border border-[#E5D5C5] px-5 py-3 text-sm font-medium text-[#6B3E1E] transition hover:bg-[#F8F5F0] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6B3E1E] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#543017] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Submit Review
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );

}
