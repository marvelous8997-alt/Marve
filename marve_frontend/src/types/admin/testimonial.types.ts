
export type TestimonialStatus = "ACTIVE" | "INACTIVE";

export interface Testimonial {
  id: number;
  uuid: string;

  customerName: string;
  customer_name?: string;

  customerRole?: string | null;
  customer_role?: string | null;

  customerCompany?: string | null;
  customer_company?: string | null;

  customerImage?: string | null;
  customer_image?: string | null;

  customerImagePublicId?: string | null;
  customer_image_public_id?: string | null;

  message: string;
  rating: number;

  status: TestimonialStatus;
  isFeatured: boolean;
  is_featured?: boolean;

  sortOrder: number;
  sort_order?: number;

  createdBy?: number | null;
  created_by?: number | null;

  updatedBy?: number | null;
  updated_by?: number | null;

  createdAt?: string;
  updatedAt?: string;
}

export interface TestimonialFormData {
  customerName: string;
  customerRole: string;
  customerCompany: string;

  customerImage: File | null;
  existingCustomerImage?: string | null;
  removeCustomerImage?: boolean;

  message: string;
  rating: number | "";

  status: TestimonialStatus;
  isFeatured: boolean;

  sortOrder: number | "";
}

export interface TestimonialFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: TestimonialStatus | "";
  rating?: number | "";
  featured?: boolean | "";
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

export interface TestimonialPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface TestimonialListResult {
  testimonials: Testimonial[];
  pagination: TestimonialPagination;
}

export interface TestimonialApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
