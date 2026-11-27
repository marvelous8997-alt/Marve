
/* =========================================================
   DASHBOARD PERIOD
========================================================= */

export type DashboardPeriod = "7D" | "30D" | "90D" | "1Y";

/* =========================================================
   DASHBOARD STATISTICS
========================================================= */

export interface DashboardStat {
  value: number;
  change: number;
  previousValue?: number;
}

export interface DashboardStats {
  totalSales: DashboardStat;
  totalOrders: DashboardStat;
  totalCustomers: DashboardStat;
  totalProducts: DashboardStat;
}

/* =========================================================
   SALES OVERVIEW
========================================================= */

export interface SalesChartData {
  label: string;
  date?: string;

  totalSales: number;
  totalOrders: number;
}

export interface SalesOverview {
  period: DashboardPeriod;

  totalSales: number;
  totalOrders: number;
  averageOrderValue: number;

  chartData: SalesChartData[];
}

/* =========================================================
   RECENT ORDER
========================================================= */

export interface DashboardRecentOrder {
  id: number | string;
  uuid?: string;

  orderNumber: string;

  customerName: string;
  customerEmail?: string | null;

  itemCount: number;

  totalAmount: number;

  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;

  paymentMethod?: PaymentMethod;

  createdAt: string;
}

/* =========================================================
   TOP PRODUCT
========================================================= */

export interface DashboardTopProduct {
  id: number | string;
  uuid?: string;

  name: string;
  slug?: string;

  image?: string | null;
  productImage?: string | null;

  categoryName?: string | null;

  unitsSold: number;
  revenue: number;
}

/* =========================================================
   RECENT REVIEW
========================================================= */

export type ReviewStatus =
  | "PENDING"
  | "APPROVED"
  | "HIDDEN";

export interface DashboardReviewUser {
  id?: number | string;
  name: string;
  email?: string | null;
}

export interface DashboardReviewProduct {
  id?: number | string;
  name: string;
  slug?: string;
  image?: string | null;
}

export interface DashboardRecentReview {
  id: number | string;
  uuid?: string;

  rating: number;

  title?: string | null;
  comment?: string | null;

  status: ReviewStatus;

  user: DashboardReviewUser;
  product: DashboardReviewProduct;

  createdAt: string;
}

/* =========================================================
   COMPLETE DASHBOARD RESPONSE
========================================================= */

export interface DashboardData {
  stats: DashboardStats;

  salesOverview: SalesOverview;

  recentOrders: DashboardRecentOrder[];

  topProducts: DashboardTopProduct[];

  recentReviews: DashboardRecentReview[];

  refreshedAt: string;
}

/* =========================================================
   DASHBOARD QUERY
========================================================= */

export interface DashboardQuery {
  period?: DashboardPeriod;

  recentOrdersLimit?: number;
  topProductsLimit?: number;
  recentReviewsLimit?: number;
}

/* =========================================================
   DASHBOARD LIST QUERY
========================================================= */

export interface DashboardListQuery {
  limit?: number;
}

/* =========================================================
   API RESPONSE
========================================================= */

export interface DashboardApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

/* =========================================================
   ORDER STATUS & PAYMENT TYPES
========================================================= */

export type OrderStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED"
  | "RETURN_REQUESTED"
  | "RETURNED";

export type PaymentStatus =
  | "PENDING"
  | "PROCESSING"
  | "PAID"
  | "FAILED"
  | "CANCELLED"
  | "REFUNDED"
  | "PARTIALLY_REFUNDED";

export type PaymentMethod = "ONLINE" | "COD";
