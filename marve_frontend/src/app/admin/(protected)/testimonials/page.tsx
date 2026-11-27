
"use client";

import { useCallback, useEffect, useState } from "react";

import AdminNavbar from "@/src/components/admin/AdminNavbar";

import TestimonialHeader from "@/src/components/admin/testimonial/TestimonialHeader";

import TestimonialSearch, {
  TestimonialFeaturedFilter,
  TestimonialRatingFilter,
  TestimonialStatusFilter,
} from "@/src/components/admin/testimonial/TestimonialSearch";

import TestimonialTable from "@/src/components/admin/testimonial/TestimonialTable";

import TestimonialPagination from "@/src/components/admin/testimonial/TestimonialPagination";

import TestimonialSkeleton from "@/src/components/admin/testimonial/TestimonialSkeleton";

import TestimonialModal from "@/src/components/admin/testimonial/TestimonialModal";

import TestimonialDetails from "@/src/components/admin/testimonial/TestimonialDetails";
import TestimonialDeleteModal from "@/src/components/admin/testimonial/TestimonialDeleteModal";
import type { Testimonial } from "@/src/types/admin/testimonial.types";
import type { TestimonialFormData } from "@/src/types/admin/testimonial.types";
import type {
  CreateTestimonialFormValues,
  UpdateTestimonialFormValues,
} from "@/src/validations/admin/testimonial.validation";
import useTestimonial from "@/src/hooks/admin/useTestimonial";

/* ========================= Constants ========================= */

const ITEMS_PER_PAGE = 8;

/* ========================= Page ========================= */

export default function TestimonialsPage() {
  /* ========================= API Hook ========================= */

const {
  testimonials,
  pagination,
  isLoading,
  isSubmitting,
  isDeleting,
  fetchTestimonials,
  createTestimonial,
  updateTestimonial,
  updateTestimonialStatus,
  updateTestimonialFeatured,
  deleteTestimonial,
} = useTestimonial();

  /* ========================= Filters ========================= */

  const [search, setSearch] = useState("");

  const [status, setStatus] =
    useState<TestimonialStatusFilter>("ALL");

  const [rating, setRating] =
    useState<TestimonialRatingFilter>("ALL");

  const [featured, setFeatured] =
    useState<TestimonialFeaturedFilter>("ALL");

  const [currentPage, setCurrentPage] = useState(1);

  /* ========================= Modal State ========================= */

  const [isTestimonialModalOpen, setIsTestimonialModalOpen] =
    useState(false);

  const [selectedTestimonial, setSelectedTestimonial] =
    useState<Testimonial | null>(null);

  const [detailsTestimonial, setDetailsTestimonial] =
    useState<Testimonial | null>(null);
const [testimonialToDelete, setTestimonialToDelete] =
  useState<Testimonial | null>(null);
  /* ========================= Fetch Testimonials ========================= */

  const loadTestimonials = useCallback(() => {
    return fetchTestimonials({
      page: currentPage,
      limit: ITEMS_PER_PAGE,
      search: search.trim() || undefined,
      status: status === "ALL" ? undefined : status,
      rating: rating === "ALL" ? undefined : Number(rating),
      featured:
        featured === "ALL"
          ? undefined
          : featured === "FEATURED",
    });
  }, [
    fetchTestimonials,
    currentPage,
    search,
    status,
    rating,
    featured,
  ]);

  useEffect(() => {
    loadTestimonials();
  }, [loadTestimonials]);

  /* ========================= Filter Handlers ========================= */

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStatusChange = (value: TestimonialStatusFilter) => {
    setStatus(value);
    setCurrentPage(1);
  };

  const handleRatingChange = (value: TestimonialRatingFilter) => {
    setRating(value);
    setCurrentPage(1);
  };

  const handleFeaturedChange = (
    value: TestimonialFeaturedFilter,
  ) => {
    setFeatured(value);
    setCurrentPage(1);
  };

  const handleReset = () => {
    setSearch("");
    setStatus("ALL");
    setRating("ALL");
    setFeatured("ALL");
    setCurrentPage(1);
  };

  /* ========================= Add ========================= */

  const handleAddTestimonial = () => {
    setSelectedTestimonial(null);
    setIsTestimonialModalOpen(true);
  };

  /* ========================= View ========================= */

  const handleView = (testimonial: Testimonial) => {
    setDetailsTestimonial(testimonial);
  };

  /* ========================= Edit ========================= */

  const handleEdit = (testimonial: Testimonial) => {
    setSelectedTestimonial(testimonial);
    setDetailsTestimonial(null);
    setIsTestimonialModalOpen(true);
  };

  /* ========================= Delete ========================= */

/* ========================= Delete ========================= */

const handleDelete = (testimonial: Testimonial) => {
  setTestimonialToDelete(testimonial);
};

/* ========================= Confirm Delete ========================= */

const handleConfirmDelete = async () => {
  if (!testimonialToDelete || isDeleting) return;

  try {
    await deleteTestimonial(testimonialToDelete.uuid);

    if (detailsTestimonial?.uuid === testimonialToDelete.uuid) {
      setDetailsTestimonial(null);
    }

    setTestimonialToDelete(null);

    await loadTestimonials();
  } catch (error) {
    console.error("Testimonial delete failed:", error);
  }
};

/* ========================= Close Delete Modal ========================= */

const handleCloseDeleteModal = () => {
  if (isDeleting) return;

  setTestimonialToDelete(null);
};

  /* ========================= Toggle Status ========================= */

  const handleToggleStatus = async (
    testimonial: Testimonial,
  ) => {
    const nextStatus =
      testimonial.status === "ACTIVE"
        ? "INACTIVE"
        : "ACTIVE";

    await updateTestimonialStatus(testimonial.uuid, {
      status: nextStatus,
    });

    await loadTestimonials();

    setDetailsTestimonial((previous) => {
      if (previous?.uuid !== testimonial.uuid) {
        return previous;
      }

      return {
        ...previous,
        status: nextStatus,
      };
    });
  };

  /* ========================= Toggle Featured ========================= */

  const handleToggleFeatured = async (
    testimonial: Testimonial,
  ) => {
    const currentFeatured =
      testimonial.isFeatured ??
      testimonial.is_featured ??
      false;

    const nextFeatured = !currentFeatured;

    await updateTestimonialFeatured(testimonial.uuid, {
      is_featured: nextFeatured,
    });

    await loadTestimonials();

    setDetailsTestimonial((previous) => {
      if (previous?.uuid !== testimonial.uuid) {
        return previous;
      }

      return {
        ...previous,
        isFeatured: nextFeatured,
        is_featured: nextFeatured,
      };
    });
  };

  /* ========================= Submit ========================= */

/* ========================= Submit ========================= */

const handleSubmit = async (data: TestimonialFormData) => {
  try {
    if (selectedTestimonial) {
      // UPDATE PAYLOAD
      const updatePayload: UpdateTestimonialFormValues = {
        customer_name: data.customerName,
        customer_role: data.customerRole,
        customer_company: data.customerCompany,
        message: data.message,
        rating: Number(data.rating),
        status: data.status,
        is_featured: data.isFeatured,
        sort_order: Number(data.sortOrder),
        customer_image: data.customerImage,
        remove_customer_image:
          data.removeCustomerImage ?? false,
      };

      await updateTestimonial(
        selectedTestimonial.uuid,
        updatePayload,
      );
    } else {
      // CREATE PAYLOAD
      const createPayload: CreateTestimonialFormValues = {
        customer_name: data.customerName,
        customer_role: data.customerRole,
        customer_company: data.customerCompany,
        message: data.message,
        rating: Number(data.rating),
        status: data.status,
        is_featured: data.isFeatured,
        sort_order: Number(data.sortOrder),
        customer_image: data.customerImage,
      };

      await createTestimonial(createPayload);
    }

    setIsTestimonialModalOpen(false);
    setSelectedTestimonial(null);
    setCurrentPage(1);

    await fetchTestimonials({
      page: 1,
      limit: ITEMS_PER_PAGE,
      search: search.trim() || undefined,
      status: status === "ALL" ? undefined : status,
      rating: rating === "ALL" ? undefined : Number(rating),
      featured:
        featured === "ALL"
          ? undefined
          : featured === "FEATURED",
    });
  } catch (error) {
    console.error("Testimonial save failed:", error);
  }
};

  /* ========================= Close Modal ========================= */

  const handleCloseModal = () => {
    if (isSubmitting) return;

    setIsTestimonialModalOpen(false);
    setSelectedTestimonial(null);
  };

  /* ========================= Close Details ========================= */

  const handleCloseDetails = () => {
    setDetailsTestimonial(null);
  };

  /* ========================= Refresh ========================= */

  const handleRefresh = async () => {
    await loadTestimonials();
  };

  /* ========================= Pagination ========================= */

const totalItems = pagination.count ?? 0;

  const totalPages = Math.max(
    1,
    pagination.totalPages ?? 1,
  );

  /* ========================= Render ========================= */

  return (
    <main className="min-h-screen bg-[#F8F5F0]">
      {/* ========================= Navbar ========================= */}

      <AdminNavbar />

      {/* ========================= Main Content ========================= */}

      <div className="px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-[1600px] space-y-5 lg:space-y-6">

          {/* ========================= Header ========================= */}

          <TestimonialHeader
            totalTestimonials={totalItems}
            onAdd={handleAddTestimonial}
            onRefresh={handleRefresh}
            isLoading={isLoading}
          />

          {/* ========================= Search / Filters ========================= */}

          <TestimonialSearch
            search={search}
            status={status}
            rating={rating}
            featured={featured}
            onSearchChange={handleSearchChange}
            onStatusChange={handleStatusChange}
            onRatingChange={handleRatingChange}
            onFeaturedChange={handleFeaturedChange}
            onReset={handleReset}
          />

          {/* ========================= Table ========================= */}

          {isLoading ? (
            <TestimonialSkeleton rows={ITEMS_PER_PAGE} />
          ) : (
            <TestimonialTable
              testimonials={testimonials}
              onView={handleView}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onToggleStatus={handleToggleStatus}
              onToggleFeatured={handleToggleFeatured}
            />
          )}

          {/* ========================= Pagination ========================= */}

          {!isLoading && totalItems > 0 && (
            <TestimonialPagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              itemsPerPage={ITEMS_PER_PAGE}
              onPageChange={setCurrentPage}
            />
          )}
        </div>
      </div>

      {/* ========================= Add / Edit Modal ========================= */}

      <TestimonialModal
        isOpen={isTestimonialModalOpen}
        testimonial={selectedTestimonial}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
      />

{/* ========================= Delete Confirmation Modal ========================= */}

<TestimonialDeleteModal
  isOpen={!!testimonialToDelete}
  customerName={
    testimonialToDelete?.customerName ??
    testimonialToDelete?.customer_name ??
    "this customer"
  }
  isDeleting={isDeleting}
  onClose={handleCloseDeleteModal}
  onConfirm={handleConfirmDelete}
/>

      {/* ========================= Details Modal ========================= */}

      {detailsTestimonial && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-[#29231F]/45 p-0 backdrop-blur-[3px] sm:items-center sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseDetails();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="testimonial-details-title"
            className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-[#F8F5F0] shadow-[0_20px_60px_rgba(41,35,31,0.18)] sm:max-h-[90vh] sm:rounded-2xl"
            onMouseDown={(event) => event.stopPropagation()}
          >
            {/* Details Header */}

            <div className="flex shrink-0 items-center justify-between border-b border-[#6B3E1E]/10 bg-white px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <h2
                  id="testimonial-details-title"
                  className="text-base font-semibold tracking-[-0.01em] text-[#29231F]"
                >
                  Testimonial Details
                </h2>

                <p className="mt-0.5 text-[10px] text-[#8A7D72]">
                  View customer feedback, rating, status, and
                  display settings.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseDetails}
                aria-label="Close testimonial details"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#8A7D72] transition-all duration-150 hover:bg-[#F8F5F0] hover:text-[#6B3E1E]"
              >
                <span className="text-lg leading-none">×</span>
              </button>
            </div>

            {/* Details Content */}

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
              <TestimonialDetails
                testimonial={detailsTestimonial}
                onEdit={handleEdit}
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
