
/* =========================================================
   REVIEW STATUS
========================================================= */

export type ReviewStatus =
  | "PENDING"
  | "APPROVED"
  | "HIDDEN";

/* =========================================================
   REVIEW MEDIA
========================================================= */

export type ReviewMediaType = "IMAGE" | "VIDEO";

export interface ReviewMedia {
  id: number | string;
  uuid?: string;

  review_id?: number | string;

  mediaType: ReviewMediaType;
  mediaUrl: string;
  mediaPublicId?: string | null;

  sortOrder: number;

  createdAt?: string | null;
  updatedAt?: string | null;

  // Original backend fields.
  media_type?: ReviewMediaType;
  media_url?: string;
  media_public_id?: string | null;
  sort_order?: number;
}

/* =========================================================
   REVIEW CUSTOMER
========================================================= */

export interface ReviewCustomer {
  id: number | string;

  firstName?: string | null;
  lastName?: string | null;

  email?: string | null;
  phone?: string | null;

  createdAt?: string | null;
}

/* =========================================================
   REVIEW PRODUCT
========================================================= */

export interface ReviewProduct {
  id: number | string;
  uuid?: string;

  name: string;
  slug?: string | null;
  sku?: string | null;

  price?: number;

  images?: {
    id?: number | string;
    uuid?: string;

    image_url?: string;
    imageUrl?: string;

    alt_text?: string | null;
    altText?: string | null;

    is_primary?: boolean;
    isPrimary?: boolean;
  }[];
}

/* =========================================================
   REVIEW ORDER
========================================================= */

export interface ReviewOrder {
  id: number | string;
  uuid?: string;

  orderNumber?: string | null;
}

/* =========================================================
   REVIEW ORDER ITEM
========================================================= */

export interface ReviewOrderItem {
  id: number | string;
  uuid?: string;

  orderId?: number | string;
  productId?: number | string;

  productName?: string | null;
  productSku?: string | null;

  variationName?: string | null;
  variationSku?: string | null;

  quantity?: number;
}

/* =========================================================
   ADMIN REVIEW
========================================================= */

export interface AdminReview {
  id: number | string;
  uuid: string;

  /* Customer */

  user_id?: number | string;
  customerId: number | string;

  customerName: string;
  customerEmail?: string | null;
  customerPhone?: string | null;

  user?: ReviewCustomer | null;

  /* Product */

  product_id?: number | string;
  productId: number | string;

  productName: string;
  productSlug?: string | null;
  productSku?: string | null;
  productImage?: string | null;
  productPrice?: number;

  product?: ReviewProduct | null;

  /* Order */

  order_id?: number | string;
  orderId: number | string;

  orderNumber?: string | null;

  order?: ReviewOrder | null;
  orderItem?: ReviewOrderItem | null;

  /* Review information */

  rating: 1 | 2 | 3 | 4 | 5;

  title?: string;
  comment?: string;

  status: ReviewStatus;

  /* Media */

  media: ReviewMedia[];

  /* Timestamps */

  createdAt?: string | null;
  updatedAt?: string | null;
}

/* =========================================================
   REVIEW FILTERS
========================================================= */

export interface ReviewFilters {
  page?: number;
  limit?: number;

  search?: string;

  status?: ReviewStatus | "ALL" | "";

  rating?: 1 | 2 | 3 | 4 | 5 | "ALL" | "";

  sortBy?: "rating" | "status" | "createdAt" | "updatedAt";

  sortOrder?: "ASC" | "DESC";
}

/* =========================================================
   PAGINATION
========================================================= */

export interface ReviewPagination {
  count: number;
  page: number;
  limit: number;
  totalPages: number;
}

/* =========================================================
   REVIEW LIST RESULT
========================================================= */

export interface ReviewListResult {
  count: number;
  page: number;
  limit: number;
  totalPages: number;

  rows: AdminReview[];
}

/* =========================================================
   REVIEW STATUS COUNTS
========================================================= */

export interface ReviewStatusCounts {
  ALL: number;
  PENDING: number;
  APPROVED: number;
  HIDDEN: number;
}

/* =========================================================
   REVIEW ACTION RESPONSE
========================================================= */

export interface ReviewActionResult {
  id: number | string;
  uuid: string;

  message?: string;
}

/* =========================================================
   API RESPONSE
========================================================= */

export interface ReviewApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
