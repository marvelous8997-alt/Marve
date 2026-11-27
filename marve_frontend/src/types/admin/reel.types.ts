
/* =========================================================
   REEL TYPES
========================================================= */

export type ReelStatus = "ACTIVE" | "INACTIVE";

/* =========================================================
   REEL PRODUCT INFO
========================================================= */

export interface ReelProductInfo {
  id: number;
  uuid?: string;
  name: string;
  slug: string;
  price: number;
  status?: "ACTIVE" | "INACTIVE";
}

/* =========================================================
   REEL ADMIN INFO
========================================================= */

export interface ReelAdminInfo {
  id: number;
  uuid?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

/* =========================================================
   REEL VIDEO
========================================================= */

export interface ReelVideo {
  videoUrl: string;
  video_url?: string;
  videoPublicId?: string;
  video_public_id?: string;
  file?: File | null;
  previewUrl?: string;
}

/* =========================================================
   REEL THUMBNAIL
========================================================= */

export interface ReelThumbnail {
  thumbnailUrl: string;
  thumbnail_url?: string;
  thumbnailPublicId?: string;
  thumbnail_public_id?: string;
  file?: File | null;
  previewUrl?: string;
}

/* =========================================================
   REEL
========================================================= */

export interface Reel {
  id: number;
  uuid: string;

  title: string;
  subtitle: string | null;

  instagramUrl: string;
  instagram_url?: string;

  videoUrl: string;
  video_url?: string;
  videoPublicId?: string | null;
  video_public_id?: string | null;

  thumbnailUrl: string | null;
  thumbnail_url?: string | null;
  thumbnailPublicId?: string | null;
  thumbnail_public_id?: string | null;

  productId: number;
  product_id?: number;
  product?: ReelProductInfo;

  status: ReelStatus;

  sortOrder: number;
  sort_order?: number;

  createdBy?: number | null;
  updatedBy?: number | null;

  createdByAdmin?: ReelAdminInfo | null;
  updatedByAdmin?: ReelAdminInfo | null;

  createdAt?: string;
  updatedAt?: string;
}

/* =========================================================
   REEL FORM DATA
========================================================= */

export interface ReelFormData {
  title: string;
  subtitle: string;

  instagramUrl: string;

  productId: number | "";

  video: File | null;
  thumbnail: File | null;

  existingVideoUrl?: string | null;
  existingThumbnailUrl?: string | null;

  status: ReelStatus;
  sortOrder: number | "";
}

/* =========================================================
   REEL FILTERS
========================================================= */

export interface ReelFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: ReelStatus | "";
  productId?: number | "";
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

/* =========================================================
   REEL PAGINATION
========================================================= */

export interface ReelPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/* =========================================================
   REEL LIST RESULT
========================================================= */

export interface ReelListResult {
  reels: Reel[];
  pagination: ReelPagination;
}

/* =========================================================
   REEL API RESPONSE
========================================================= */

export interface ReelApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
