
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import AdminNavbar from "@/src/components/admin/AdminNavbar";

import ReviewHeader from "@/src/components/admin/review/ReviewHeader";

import ReviewSearch, {
  ReviewRatingFilter,
  ReviewStatusFilter,
} from "@/src/components/admin/review/ReviewSearch";

import ReviewTable from "@/src/components/admin/review/ReviewTable";

import ReviewPagination from "@/src/components/admin/review/ReviewPagination";

import ReviewSkeleton from "@/src/components/admin/review/ReviewSkeleton";

import ReviewModal from "@/src/components/admin/review/ReviewModal";

import ReviewDeleteModal from "@/src/components/admin/review/ReviewDeleteModal";

import useReview from "@/src/hooks/admin/useReview";

import type { AdminReview } from "@/src/types/admin/review.types";

/* ========================= Constants ========================= */

const ITEMS_PER_PAGE = 8;

/* ========================= Page ========================= */

export default function ReviewsPage() {
  /* ========================= Hook ========================= */

  const {
    reviews,
    selectedReview,
    statusCounts,
    pagination,
    isLoading,
    isFetchingDetails,
    isFetchingCounts,
    isApproving,
    isHiding,
    isDeleting,
    fetchReviews,
    fetchReviewDetails,
    fetchReviewStatusCounts,
    approveReview,
    hideReview,
    deleteReview,
    clearSelectedReview,
  } = useReview();

  /* ========================= Local State ========================= */

  const [search, setSearch] = useState("");

  const [status, setStatus] =
    useState<ReviewStatusFilter>("ALL");

  const [rating, setRating] =
    useState<ReviewRatingFilter>("ALL");

  const [currentPage, setCurrentPage] = useState(1);

  const [
    isReviewModalOpen,
    setIsReviewModalOpen,
  ] = useState(false);

  const [
    reviewToDelete,
    setReviewToDelete,
  ] = useState<AdminReview | null>(null);

  const [
    isDeleteModalOpen,
    setIsDeleteModalOpen,
  ] = useState(false);

  /* ========================= Fetch Reviews ========================= */

  const loadReviews = useCallback(async () => {
    await fetchReviews({
      page: currentPage,
      limit: ITEMS_PER_PAGE,
      search: search.trim() || undefined,
      status: status === "ALL" ? "ALL" : status,
      rating:
        rating === "ALL"
          ? "ALL"
          : (Number(rating) as 1 | 2 | 3 | 4 | 5),
    });
  }, [
    fetchReviews,
    currentPage,
    search,
    status,
    rating,
  ]);

  /* ========================= Initial / Filter Fetch ========================= */

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  /* ========================= Status Counts ========================= */

  useEffect(() => {
    void fetchReviewStatusCounts();
  }, [fetchReviewStatusCounts]);

  /* ========================= Search ========================= */

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  /* ========================= Status ========================= */

  const handleStatusChange = (
    value: ReviewStatusFilter,
  ) => {
    setStatus(value);
    setCurrentPage(1);
  };

  /* ========================= Rating ========================= */

  const handleRatingChange = (
    value: ReviewRatingFilter,
  ) => {
    setRating(value);
    setCurrentPage(1);
  };

  /* ========================= Reset Filters ========================= */

  const handleReset = () => {
    setSearch("");
    setStatus("ALL");
    setRating("ALL");
    setCurrentPage(1);
  };

  /* ========================= View ========================= */

  const handleView = async (review: AdminReview) => {
    if (!review.uuid) return;

    const result = await fetchReviewDetails(review.uuid);

    if (result) {
      setIsReviewModalOpen(true);
    }
  };

  /* ========================= Approve ========================= */

  const handleApprove = async (review: AdminReview) => {
    if (!review.uuid) return;

    await approveReview(review.uuid);

    await Promise.all([
      loadReviews(),
      fetchReviewStatusCounts(),
    ]);
  };

  /* ========================= Hide ========================= */

  const handleHide = async (review: AdminReview) => {
    if (!review.uuid) return;

    await hideReview(review.uuid);

    await Promise.all([
      loadReviews(),
      fetchReviewStatusCounts(),
    ]);
  };

  /* ========================= Open Delete Modal ========================= */

  const handleOpenDeleteModal = (review: AdminReview) => {
    setReviewToDelete(review);
    setIsDeleteModalOpen(true);
  };

  /* ========================= Close Delete Modal ========================= */

  const handleCloseDeleteModal = () => {
    if (isDeleting) return;

    setIsDeleteModalOpen(false);
    setReviewToDelete(null);
  };

  /* ========================= Confirm Delete ========================= */

  const handleConfirmDelete = async () => {
    if (!reviewToDelete?.uuid || isDeleting) return;

    await deleteReview(reviewToDelete.uuid);

    await Promise.all([
      loadReviews(),
      fetchReviewStatusCounts(),
    ]);

    if (selectedReview?.uuid === reviewToDelete.uuid) {
      handleCloseModal();
    }

    setIsDeleteModalOpen(false);
    setReviewToDelete(null);
  };

  /* ========================= Close Review Modal ========================= */

  const handleCloseModal = () => {
    setIsReviewModalOpen(false);
    clearSelectedReview();
  };

  /* ========================= Refresh ========================= */

  const handleRefresh = async () => {
    await Promise.all([
      loadReviews(),
      fetchReviewStatusCounts(),
    ]);
  };

  /* ========================= Render ========================= */

  return (
    <main className="min-h-screen bg-[#F8F5F0]">
      {/* ========================= Navbar ========================= */}

      <AdminNavbar />

      {/* ========================= Main Content ========================= */}

      <div className="px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-[1600px] space-y-5 lg:space-y-6">

          {/* ========================= Header ========================= */}

          <ReviewHeader
            totalReviews={statusCounts.ALL}
            onRefresh={handleRefresh}
            isLoading={isLoading || isFetchingCounts}
          />

          {/* ========================= Search / Filters ========================= */}

          <ReviewSearch
            search={search}
            status={status}
            rating={rating}
            onSearchChange={handleSearchChange}
            onStatusChange={handleStatusChange}
            onRatingChange={handleRatingChange}
            onReset={handleReset}
          />

          {/* ========================= Table ========================= */}

          {isLoading ? (
            <ReviewSkeleton rows={ITEMS_PER_PAGE} />
          ) : (
            <ReviewTable
              reviews={reviews}
              onView={handleView}
              onApprove={handleApprove}
              onHide={handleHide}
              onDelete={handleOpenDeleteModal}
              isApproving={isApproving}
              isHiding={isHiding}
              isDeleting={isDeleting}
            />
          )}

          {/* ========================= Pagination ========================= */}

          {!isLoading && pagination.count > 0 && (
            <ReviewPagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              totalItems={pagination.count}
              itemsPerPage={pagination.limit}
              onPageChange={setCurrentPage}
            />
          )}
        </div>
      </div>

      {/* ========================= Review Details Modal ========================= */}

      <ReviewModal
        isOpen={isReviewModalOpen}
        review={selectedReview}
        onClose={handleCloseModal}
      />

      {/* ========================= Review Delete Confirmation Modal ========================= */}

      <ReviewDeleteModal
        isOpen={isDeleteModalOpen}
        reviewName={
          reviewToDelete?.title ||
          reviewToDelete?.productName ||
          "Selected review"
        }
        isDeleting={isDeleting}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
      />
    </main>
  );
}
