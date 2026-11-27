
/* =========================================================
   ANALYTICS DATE RANGE
========================================================= */

export type AnalyticsRange =
  | "TODAY"
  | "7D"
  | "30D"
  | "90D"
  | "THIS_YEAR"
  | "CUSTOM";

export type AnalyticsSalesPeriod = "7D" | "30D" | "90D" | "1Y";

export interface AnalyticsDateRangeQuery {
  range?: AnalyticsRange;
  startDate?: string;
  endDate?: string;
}

/* =========================================================
   ANALYTICS QUERY
========================================================= */

export interface AnalyticsQuery extends AnalyticsDateRangeQuery {
  productLimit?: number;
  categoryLimit?: number;
}

export interface AnalyticsProductsQuery extends AnalyticsDateRangeQuery {
  limit?: number;
}

export interface AnalyticsCategoriesQuery extends AnalyticsDateRangeQuery {
  limit?: number;
}

export interface AnalyticsSalesQuery extends AnalyticsDateRangeQuery {
  period?: AnalyticsSalesPeriod;
}

/* =========================================================
   COMMON ANALYTICS STAT
========================================================= */

export interface AnalyticsStat {
  value: number;
  change: number;
  previousValue?: number | null;
}

/* =========================================================
   ANALYTICS OVERVIEW / STATISTICS
========================================================= */

export interface AnalyticsOverview {
  totalRevenue: AnalyticsStat;
  totalOrders: AnalyticsStat;
  averageOrderValue: AnalyticsStat;

  // Null when visitor/session tracking is not available.
  conversionRate: AnalyticsStat | null;

  returningCustomers: AnalyticsStat;
}

/* =========================================================
   SALES OVERVIEW
========================================================= */

export interface AnalyticsSalesChartData {
  label: string;
  date?: string;

  revenue: number;
  orders: number;
}

export interface AnalyticsSalesOverview {
  period: AnalyticsSalesPeriod;

  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;

  chartData: AnalyticsSalesChartData[];
}

/* =========================================================
   ORDERS OVERVIEW
========================================================= */

export type AnalyticsOrderStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED"
  | "RETURN_REQUESTED"
  | "RETURNED";

export interface AnalyticsOrderStatusItem {
  status: AnalyticsOrderStatus;
  label: string;
  count: number;
  percentage: number;
}

export interface AnalyticsOrdersOverview {
  totalOrders: number;

  statuses: AnalyticsOrderStatusItem[];

  deliveredOrders: number;
  cancelledOrders: number;

  deliveryRate: number;
  cancellationRate: number;

  previousDeliveryRate?: number | null;
  previousCancellationRate?: number | null;

  deliveryRateChange?: number | null;
  cancellationRateChange?: number | null;
}

/* =========================================================
   CUSTOMER INSIGHTS
========================================================= */

export interface AnalyticsCustomerInsights {
  totalCustomers: number;
  newCustomers: number;
  returningCustomers: number;

  newCustomerPercentage: number;
  returningCustomerPercentage: number;

  repeatPurchaseRate: number;

  previousTotalCustomers?: number | null;
  previousNewCustomers?: number | null;
  previousReturningCustomers?: number | null;

  repeatPurchaseRateChange?: number | null;
}

/* =========================================================
   PRODUCT PERFORMANCE
========================================================= */

export interface AnalyticsProductPerformanceItem {
  id: number | string;
  uuid?: string;

  name: string;
  slug?: string;

  image?: string | null;
  productImage?: string | null;

  categoryName?: string | null;

  unitsSold: number;
  revenue: number;
  orders: number;

  rating?: number | null;
  reviewCount?: number;

  growth: number;
}

export interface AnalyticsProductPerformance {
  products: AnalyticsProductPerformanceItem[];

  totalProducts?: number;
}

/* =========================================================
   CATEGORY PERFORMANCE
========================================================= */

export interface AnalyticsCategoryPerformanceItem {
  id: number | string;
  uuid?: string;

  name: string;

  revenue: number;
  orders: number;
  unitsSold: number;

  growth: number;
}

export interface AnalyticsCategoryPerformance {
  categories: AnalyticsCategoryPerformanceItem[];

  totalRevenue: number;
  totalOrders: number;
  totalUnitsSold: number;
}

/* =========================================================
   FULFILLMENT ANALYTICS
========================================================= */

export type AnalyticsFulfillmentStatus =
  | "PENDING"
  | "READY_TO_SHIP"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "FAILED"
  | "CANCELLED"
  | "RETURN_TO_ORIGIN";

export interface AnalyticsFulfillmentStatusItem {
  status: AnalyticsFulfillmentStatus;
  label: string;

  count: number;
  percentage: number;

  description?: string;
}

export interface AnalyticsFulfillmentMetric {
  value: number | null;
  change: number | null;
}

export interface AnalyticsFulfillment {
  totalOrders: number;

  statuses: AnalyticsFulfillmentStatusItem[];

  deliveredOrders: number;
  cancelledOrders: number;

  deliveryRate: number;
  cancellationRate: number;

  averageProcessingTime: AnalyticsFulfillmentMetric;
  averageDeliveryTime: AnalyticsFulfillmentMetric;

  totalFulfillmentTime?: number | null;
}

/* =========================================================
   COMPLETE ANALYTICS RESPONSE
========================================================= */

export interface AnalyticsData {
  overview: AnalyticsOverview;

  salesOverview: AnalyticsSalesOverview;

  ordersOverview: AnalyticsOrdersOverview;

  customerInsights: AnalyticsCustomerInsights;

  productPerformance: AnalyticsProductPerformance;

  categoryPerformance: AnalyticsCategoryPerformance;

  fulfillment: AnalyticsFulfillment;

  refreshedAt: string;
}

/* =========================================================
   ANALYTICS EXPORT
========================================================= */

export type AnalyticsExportFormat = "CSV";

export interface AnalyticsExportQuery extends AnalyticsDateRangeQuery {
  format?: AnalyticsExportFormat;
}

export interface AnalyticsExportResponse {
  filename: string;
  contentType: string;
  content: string;
}

/* =========================================================
   API RESPONSE
========================================================= */

export interface AnalyticsApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

/* =========================================================
   API ERROR
========================================================= */

export interface AnalyticsApiError {
  success?: boolean;
  message: string;
  errors?: string[];
}
