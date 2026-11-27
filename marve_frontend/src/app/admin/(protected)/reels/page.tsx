
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import AdminNavbar from "@/src/components/admin/AdminNavbar";

import ReelHeader from "@/src/components/admin/reel/ReelHeader";
import ReelSearch, {
  type ReelStatusFilter,
} from "@/src/components/admin/reel/ReelSearch";
import ReelTable from "@/src/components/admin/reel/ReelTable";
import ReelPagination from "@/src/components/admin/reel/ReelPagination";
import ReelSkeleton from "@/src/components/admin/reel/ReelSkeleton";
import ReelModal from "@/src/components/admin/reel/ReelModal";
import ReelDetails from "@/src/components/admin/reel/ReelDetails";
import ReelDeleteModal from "@/src/components/admin/reel/ReelDeleteModal";

import useReel from "@/src/hooks/admin/useReel";
import useProduct from "@/src/hooks/admin/useProduct";

import type {
  Reel,
  ReelFilters,
  ReelProductInfo,
} from "@/src/types/admin/reel.types";
import type {
  CreateReelFormValues,
  UpdateReelFormValues,
} from "@/src/validations/admin/reel.validation";
import type { ReelFormData } from "@/src/components/admin/reel/ReelForm";

const ITEMS_PER_PAGE = 8;

/* =========================================================
   REELS PAGE
========================================================= */

export default function ReelsPage() {
  /* ========================= State ========================= */

  const [search, setSearch] = useState("");
  const [status, setStatus] =
    useState<ReelStatusFilter>("ALL");
  const [productId, setProductId] = useState("ALL");

  const [currentPage, setCurrentPage] = useState(1);

  const [isReelModalOpen, setIsReelModalOpen] =
    useState(false);

  const [selectedReel, setSelectedReel] =
    useState<Reel | null>(null);

  const [detailsReel, setDetailsReel] =
    useState<Reel | null>(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] =
    useState(false);

  const [reelToDelete, setReelToDelete] =
    useState<Reel | null>(null);

  /* ========================= Reel Hook ========================= */

  const {
    reels,
    pagination,
    isLoading,
    isSubmitting,
    isDeleting,
    isUpdatingStatus,
    fetchReels,
    createReel,
    updateReel,
    updateReelStatus,
    deleteReel,
  } = useReel();

  /* ========================= Product Hook ========================= */

  const {
    products,
    fetchProducts,
  } = useProduct();

  /* ========================= Fetch Active Products ========================= */

  useEffect(() => {
    void fetchProducts({
      page: 1,
      limit: 1000,
      status: "ACTIVE",
    }).catch(() => {
      // Product hook handles API error notifications.
    });
  }, [fetchProducts]);

  /* ========================= Active Product Options ========================= */

  const activeProducts = useMemo<ReelProductInfo[]>(
    () =>
      products
        .filter((item) => item.status === "ACTIVE")
        .map((item) => ({
          id: item.id,
          uuid: item.uuid,
          name: item.name,
          slug: item.slug,
          price: Number(item.price),
          status: item.status,
        })),
    [products],
  );

  /* ========================= Search Product Options ========================= */

  const productOptions = useMemo(
    () =>
      activeProducts.map((item) => ({
        id: item.id,
        name: item.name,
      })),
    [activeProducts],
  );

  /* ========================= Request Filters ========================= */

  const requestFilters = useMemo<ReelFilters>(
    () => ({
      page: currentPage,
      limit: ITEMS_PER_PAGE,
      search: search.trim() || undefined,
      status: status === "ALL" ? "" : status,
      productId:
        productId === "ALL" ? "" : Number(productId),
    }),
    [
      currentPage,
      search,
      status,
      productId,
    ],
  );

  /* ========================= Fetch Reels ========================= */

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchReels(requestFilters).catch(() => {
        // Reel hook handles API error notifications.
      });
    }, 250);

    return () => window.clearTimeout(timer);
  }, [fetchReels, requestFilters]);

  /* ========================= Search ========================= */

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearch(value);
      setCurrentPage(1);
    },
    [],
  );

  /* ========================= Status Filter ========================= */

  const handleStatusChange = useCallback(
    (value: ReelStatusFilter) => {
      setStatus(value);
      setCurrentPage(1);
    },
    [],
  );

  /* ========================= Product Filter ========================= */

  const handleProductChange = useCallback(
    (value: string) => {
      setProductId(value);
      setCurrentPage(1);
    },
    [],
  );

  /* ========================= Reset Filters ========================= */

  const handleReset = useCallback(() => {
    setSearch("");
    setStatus("ALL");
    setProductId("ALL");
    setCurrentPage(1);
  }, []);

  /* ========================= Add Reel ========================= */

  const handleAdd = useCallback(() => {
    setSelectedReel(null);
    setDetailsReel(null);
    setIsReelModalOpen(true);
  }, []);

  /* ========================= View Reel ========================= */

  const handleView = useCallback((reel: Reel) => {
    setDetailsReel(reel);
  }, []);

  /* ========================= Edit Reel ========================= */

  const handleEdit = useCallback((reel: Reel) => {
    setSelectedReel(reel);
    setDetailsReel(null);
    setIsReelModalOpen(true);
  }, []);

  /* ========================= Refresh ========================= */

  const handleRefresh = useCallback(async () => {
    try {
      await fetchReels(requestFilters);
    } catch {
      // Reel hook handles API error notifications.
    }
  }, [
    fetchReels,
    requestFilters,
  ]);

  /* ========================= Delete Reel ========================= */

  const handleDelete = useCallback((reel: Reel) => {
    setReelToDelete(reel);
    setIsDeleteModalOpen(true);
  }, []);

  /* ========================= Close Delete Modal ========================= */

  const handleCloseDeleteModal = useCallback(() => {
    if (isDeleting) return;

    setIsDeleteModalOpen(false);
    setReelToDelete(null);
  }, [isDeleting]);

  /* ========================= Confirm Delete ========================= */

  const handleConfirmDelete = useCallback(async () => {
    if (!reelToDelete || isDeleting) return;

    try {
      await deleteReel(reelToDelete.uuid);

      setIsDeleteModalOpen(false);
      setReelToDelete(null);

      await fetchReels(requestFilters);
    } catch {
      // Reel hook handles API error notifications.
    }
  }, [
    reelToDelete,
    isDeleting,
    deleteReel,
    fetchReels,
    requestFilters,
  ]);

  /* ========================= Toggle Reel Status ========================= */

  const handleToggleStatus = useCallback(
    async (reel: Reel) => {
      const nextStatus =
        reel.status === "ACTIVE"
          ? "INACTIVE"
          : "ACTIVE";

      try {
        await updateReelStatus(reel.uuid, {
          status: nextStatus,
        });

        await fetchReels(requestFilters);
      } catch {
        // Reel hook handles API error notifications.
      }
    },
    [
      updateReelStatus,
      fetchReels,
      requestFilters,
    ],
  );

  /* ========================= Create / Update Reel ========================= */

  const handleSubmit = useCallback(
    async (data: ReelFormData) => {
      const title = data.title.trim();
      const subtitle = data.subtitle.trim();
      const instagramUrl = data.instagramUrl.trim();
      const selectedProductId = Number(data.productId);
      const sortOrder = Number(data.sortOrder);

      if (!title) {
        window.alert("Please enter a reel title.");
        return;
      }

      if (
        !Number.isInteger(selectedProductId) ||
        selectedProductId <= 0
      ) {
        window.alert("Please select a valid product.");
        return;
      }

      if (!instagramUrl) {
        window.alert("Please enter an Instagram Reel URL.");
        return;
      }

      if (
        !selectedReel &&
        !(data.video instanceof File)
      ) {
        window.alert("Please upload a reel video.");
        return;
      }

      if (
        !Number.isInteger(sortOrder) ||
        sortOrder < 0
      ) {
        window.alert(
          "Sort order must be a non-negative whole number.",
        );
        return;
      }
const commonPayload = {
  title,
  subtitle,
  instagram_url: instagramUrl,
  product_id: selectedProductId,
  thumbnail: data.thumbnail,
  status: data.status,
  sort_order: sortOrder,
};

try {
  if (selectedReel) {
    const updatePayload: UpdateReelFormValues = {
      ...commonPayload,
      video: data.video ?? undefined,
    };

    await updateReel(
      selectedReel.uuid,
      updatePayload,
    );
  } else {
    if (!(data.video instanceof File)) {
      window.alert("Please upload a reel video.");
      return;
    }

    const createPayload: CreateReelFormValues = {
      ...commonPayload,
      video: data.video,
    };

    await createReel(createPayload);
  }

  setIsReelModalOpen(false);
  setSelectedReel(null);
  setCurrentPage(1);

  await fetchReels({
    ...requestFilters,
    page: 1,
  });
} catch {
  // Reel hook handles API error notifications.
}
    },
    [
      selectedReel,
      createReel,
      updateReel,
      fetchReels,
      requestFilters,
    ],
  );

  /* ========================= Close Reel Modal ========================= */

  const handleCloseModal = useCallback(() => {
    if (isSubmitting) return;

    setIsReelModalOpen(false);
    setSelectedReel(null);
  }, [isSubmitting]);

  /* ========================= Close Details ========================= */

  const handleCloseDetails = useCallback(() => {
    setDetailsReel(null);
  }, []);

  /* ========================= Pagination ========================= */

const totalItems = pagination.count;

const totalPages = Math.max(
  1,
  pagination.totalPages
);

  /* ========================= Render ========================= */

  return (
    <main className="min-h-screen bg-[#F8F5F0]">
      <AdminNavbar />

      <div className="px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-[1600px] space-y-5 lg:space-y-6">

          {/* ========================= Header ========================= */}

          <ReelHeader
            totalReels={totalItems}
            onAdd={handleAdd}
            onRefresh={handleRefresh}
            isLoading={isLoading}
          />

          {/* ========================= Search ========================= */}

          <ReelSearch
            search={search}
            status={status}
            productId={productId}
            products={productOptions}
            onSearchChange={handleSearchChange}
            onStatusChange={handleStatusChange}
            onProductChange={handleProductChange}
            onReset={handleReset}
          />

          {/* ========================= Reel Table ========================= */}

          {isLoading ? (
            <ReelSkeleton rows={ITEMS_PER_PAGE} />
          ) : (
            <ReelTable
              reels={reels}
              onView={handleView}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onToggleStatus={handleToggleStatus}
              isUpdatingStatus={isUpdatingStatus}
            />
          )}

          {/* ========================= Pagination ========================= */}

          {!isLoading && totalItems > 0 && (
            <ReelPagination
              currentPage={pagination.page}
              totalPages={totalPages}
              totalItems={totalItems}
              itemsPerPage={pagination.limit}
              onPageChange={setCurrentPage}
            />
          )}
        </div>
      </div>

      {/* ========================= Reel Create / Edit Modal ========================= */}

      <ReelModal
        isOpen={isReelModalOpen}
        reel={selectedReel}
        products={activeProducts}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
      />

      {/* ========================= Delete Confirmation Modal ========================= */}

      <ReelDeleteModal
        isOpen={isDeleteModalOpen}
        reelTitle={reelToDelete?.title ?? ""}
        isDeleting={isDeleting}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
      />

      {/* ========================= Reel Details Modal ========================= */}

      {detailsReel && (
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
            aria-labelledby="reel-details-title"
            className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-[#F8F5F0] shadow-[0_20px_60px_rgba(41,35,31,0.18)] sm:max-h-[90vh] sm:rounded-2xl"
            onMouseDown={(event) => event.stopPropagation()}
          >
            {/* ========================= Details Header ========================= */}

            <div className="flex shrink-0 items-center justify-between border-b border-[#6B3E1E]/10 bg-white px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <h2
                  id="reel-details-title"
                  className="text-base font-semibold tracking-[-0.01em] text-[#29231F]"
                >
                  Reel Details
                </h2>

                <p className="mt-0.5 text-[10px] text-[#8A7D72]">
                  View reel information, video, Instagram URL,
                  and associated product.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseDetails}
                aria-label="Close reel details"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#8A7D72] transition-all duration-150 hover:bg-[#F8F5F0] hover:text-[#6B3E1E]"
              >
                <span className="text-lg leading-none">×</span>
              </button>
            </div>

            {/* ========================= Details Content ========================= */}

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
              <ReelDetails
                reel={detailsReel}
                onEdit={(reel) => {
                  handleCloseDetails();
                  handleEdit(reel);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
