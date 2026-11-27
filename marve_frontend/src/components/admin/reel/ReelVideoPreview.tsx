
"use client";

import { useState } from "react";
import {
  Film,
  Play,
  VideoOff,
} from "lucide-react";

/* ========================= Props ========================= */

interface ReelVideoPreviewProps {
  videoUrl?: string | null;
  thumbnailUrl?: string | null;
  title?: string;
  className?: string;
  autoPlay?: boolean;
  muted?: boolean;
  controls?: boolean;
}

/* ========================= Component ========================= */

export default function ReelVideoPreview({
  videoUrl,
  thumbnailUrl,
  title = "Reel Preview",
  className = "",
  autoPlay = false,
  muted = true,
  controls = true,
}: ReelVideoPreviewProps) {
  const [hasError, setHasError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const hasVideo = Boolean(videoUrl?.trim()) && !hasError;

  /* ========================= Render ========================= */

  return (
    <div
      className={`relative mx-auto aspect-[9/16] w-full max-w-[280px] overflow-hidden rounded-2xl border border-[#6B3E1E]/15 bg-[#29231F] shadow-[0_8px_30px_rgba(41,35,31,0.12)] ${className}`}
    >
      {hasVideo ? (
        <>
          {/* ========================= Video Player ========================= */}

          <video
            key={videoUrl}
            src={videoUrl ?? undefined}
            poster={thumbnailUrl || undefined}
            title={title}
            controls={controls}
            autoPlay={autoPlay}
            muted={muted}
            playsInline
            preload="metadata"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            onError={() => {
              setHasError(true);
              setIsPlaying(false);
            }}
            className="absolute inset-0 h-full w-full bg-black object-contain"
          />

          {/* ========================= Video Label ========================= */}

          <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-1.5 text-[10px] font-semibold text-white backdrop-blur-md">
            <Film size={12} />
            Reel Preview
          </div>

          {/* ========================= Playing Indicator ========================= */}

          {!controls && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              {!isPlaying && (
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md">
                  <Play size={21} fill="currentColor" />
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        /* ========================= Empty / Error State ========================= */

        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#F8F5F0] px-5 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#6B3E1E]/10 bg-white text-[#A0958C]">
            <VideoOff size={25} strokeWidth={1.6} />
          </div>

          <div>
            <p className="text-sm font-semibold text-[#39312B]">
              {hasError ? "Video unavailable" : "No Video Available"}
            </p>

            <p className="mt-1 text-xs leading-5 text-[#8A7D72]">
              {hasError
                ? "Unable to load this reel video. Please check the video URL."
                : "Upload a video to see the reel preview here."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
