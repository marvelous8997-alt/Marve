
/* =========================
   Review Types
========================= */

export type ReviewStatus =
  | "PENDING"
  | "APPROVED"
  | "HIDDEN";

export type ReviewMediaType =
  | "IMAGE"
  | "VIDEO";

/* =========================
   Review Media
========================= */

export interface UserReviewMedia {
  id: number;
  uuid: string;
  review_id: number;
  media_type: ReviewMediaType;
  media_url: string;
  media_public_id: string | null;
  sort_order: number;
  createdAt: string;
  updatedAt: string;
}

/* =========================
   Review User
========================= */

export interface ReviewUser {
  id: number;
  uuid?: string;
  firstName: string | null;
  lastName: string | null;
}

/* =========================
   Review Product
========================= */

export interface ReviewProduct {
  id: number;
  uuid: string;
  name: string;
  slug?: string;
  sku?: string;
  images?: {
    id: number;
    uuid: string;
    image_url: string;
    alt_text: string | null;
    is_primary: boolean;
  }[];
}

/* =========================
   Review Order
========================= */

export interface ReviewOrder {
  id: number;
  uuid: string;
  orderNumber?: string;
  orderStatus?: string;
}

/* =========================
   Review Order Item
========================= */

export interface ReviewOrderItem {
  id: number;
  uuid: string;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  productImage: string | null;
}

/* =========================
   Review
========================= */

export interface UserReview {
  id: number;
  uuid: string;

  user_id: number;
  product_id: number;
  order_id: number;
  order_item_id: number;

  rating: number;
  title: string | null;
  comment: string;

  status: ReviewStatus;

  createdAt: string;
  updatedAt: string;
}

/* =========================
   Review With Relations
========================= */

export interface UserReviewWithRelations extends UserReview {
  user?: ReviewUser | null;
  product?: ReviewProduct | null;
  order?: ReviewOrder | null;
  orderItem?: ReviewOrderItem | null;
  media?: UserReviewMedia[];
}

/* =========================
   Create Review Payload
========================= */

export interface CreateReviewPayload {
  orderItemUuid: string;
  rating: number;
  title?: string | null;
  comment: string;
}

/* =========================
   Review Media Files
========================= */

export interface ReviewMediaFiles {
  images?: File[];
  video?: File | null;
}

/* =========================
   Create Review Form Data
========================= */

export interface CreateReviewFormData extends CreateReviewPayload {
  images?: File[];
  video?: File | null;
}

/* =========================
   User Review Filters
========================= */

export interface GetUserReviewsParams {
  page?: number;
  limit?: number;
  status?: ReviewStatus;
  search?: string;
}

/* =========================
   Product Review Filters
========================= */

export type ProductReviewSort =
  | "newest"
  | "oldest"
  | "highest"
  | "lowest";

export interface GetProductReviewsParams {
  page?: number;
  limit?: number;
  rating?: number;
  sortBy?: ProductReviewSort;
}

/* =========================
   Review Pagination
========================= */

export interface ReviewPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/* =========================
   Paginated Reviews
========================= */

export interface PaginatedReviewsData {
  reviews: UserReviewWithRelations[];
  pagination: ReviewPagination;
}

/* =========================
   Product Review Statistics
========================= */

export interface ProductReviewStats {
  totalReviews: number;
  averageRating: number;
  ratingCounts: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
}

/* =========================
   API Response
========================= */

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T | null;
  errors: unknown;
  timestamp: string;
}

/* =========================
   Review API Responses
========================= */

export type CreateReviewResponse =
  ApiResponse<UserReviewWithRelations>;

export type GetUserReviewsResponse =
  ApiResponse<PaginatedReviewsData>;

export type GetUserReviewResponse =
  ApiResponse<UserReviewWithRelations>;

export type GetProductReviewsResponse =
  ApiResponse<PaginatedReviewsData>;

export type GetProductReviewStatsResponse =
  ApiResponse<ProductReviewStats>;
