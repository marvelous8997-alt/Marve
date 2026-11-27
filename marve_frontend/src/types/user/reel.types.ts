
/* =========================
   Reel Status
========================= */

export type ReelStatus = "ACTIVE" | "INACTIVE";

/* =========================
   Reel Product
========================= */

export interface UserReelProduct {
  id: number;
  uuid: string;
  name: string;
  slug: string;
  price: number;
  compare_at_price: number | null;
  status: ReelStatus;

  featured: boolean;
  is_new_arrival: boolean;
  is_bestseller: boolean;
  is_sale: boolean;
}

/* =========================
   Reel
========================= */

export interface UserReel {
  id: number;
  uuid: string;

  title: string;
  subtitle: string | null;

  instagram_url: string;
  video_url: string;
  thumbnail_url: string | null;

  product_id: number;
  status: ReelStatus;
  sort_order: number;

  createdAt: string;
  updatedAt: string;

  product?: UserReelProduct | null;
}

/* =========================
   Reel Pagination
========================= */

export interface ReelPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/* =========================
   Reel Filters
========================= */

export interface GetReelsParams {
  page?: number;
  limit?: number;
  search?: string;
  productId?: number;
}

/* =========================
   Paginated Reels
========================= */

export interface PaginatedReelsData {
  reels: UserReel[];
  pagination: ReelPagination;
}

/* =========================
   API Response
========================= */

export interface ReelApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T | null;
  errors: unknown;
  timestamp: string;
}

/* =========================
   Reel API Responses
========================= */

export type GetReelsResponse =
  ReelApiResponse<PaginatedReelsData>;

export type GetAllReelsResponse =
  ReelApiResponse<{
    reels: UserReel[];
  }>;

export type GetReelByUuidResponse =
  ReelApiResponse<UserReel>;
