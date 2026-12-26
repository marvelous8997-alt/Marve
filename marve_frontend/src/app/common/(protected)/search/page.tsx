
"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import Navbar from "@/src/components/common/Navbar";
import Footer from "@/src/components/common/Footer";

import ProductGrid, {
  type Product,
} from "@/src/components/common/product/ProductGrid";

import { getProductsService } from "@/src/services/user/product.service";
import type {
  UserProductWithRelations,
} from "@/src/types/user/product.types";

const PAGE_SIZE = 12;

function SearchPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const query = searchParams.get("q")?.trim() ?? "";

  const [products, setProducts] = useState<UserProductWithRelations[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [inputValue, setInputValue] = useState(query);

  useEffect(() => {
    setInputValue(query);
    setCurrentPage(1);
  }, [query]);

  const fetchSearchResults = useCallback(async () => {
    if (!query) {
      setProducts([]);
      setTotalPages(1);
      setTotalProducts(0);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getProductsService({
        search: query,
        page: currentPage,
        limit: PAGE_SIZE,
      });

      if (!response.success || !response.data) {
        throw new Error("Unable to fetch search results.");
      }

      setProducts(response.data.products ?? []);
      setTotalPages(response.data.pagination?.totalPages ?? 1);
      setTotalProducts(response.data.pagination?.total ?? 0);
    } catch (error) {
      console.error("Search products error:", error);
      setProducts([]);
      setError("Unable to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [query, currentPage]);

  useEffect(() => {
    void fetchSearchResults();
  }, [fetchSearchResults]);

  const mappedProducts: Product[] = useMemo(
    () =>
      products.map((product) => {
        const primaryImage =
          product.images?.find((image) => image.is_primary) ??
          product.images?.[0];

        const price = Number(product.price ?? 0);
        const originalPrice = Number(product.compare_at_price ?? 0);

        const discount =
          originalPrice > price && originalPrice > 0
            ? Math.round(((originalPrice - price) / originalPrice) * 100)
            : undefined;

        return {
          id: product.id,
          name: product.name,
          category: product.category?.name ?? "Home & Kitchen",
          categoryId: product.category_id,
          image:
            primaryImage?.image_url ??
            "/assets/images/home/home_lifestyle.jpg",
          price,
          originalPrice:
            originalPrice > price ? originalPrice : undefined,
          discount,
          href: `/common/products/${product.slug}`,
          isNew: Boolean(product.is_new_arrival),
          isSale: Boolean(product.is_sale),
          stock: Number(product.stock ?? 0),
        };
      }),
    [products],
  );

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const value = inputValue.trim();

    if (!value) return;

    router.push(`/common/search?q=${encodeURIComponent(value)}`);
  };

  const changePage = (page: number) => {
    if (page < 1 || page > totalPages || page === currentPage) return;

    setCurrentPage(page);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };


  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-white">
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#A66A32]">
              MARVE COLLECTION
            </p>

            <h1 className="text-2xl font-semibold text-[#39312B] sm:text-3xl">
              Search Products
            </h1>

            <form
              onSubmit={handleSearch}
              className="mt-6 flex h-12 max-w-2xl items-center gap-3 rounded-lg border border-[#E8DED4] bg-[#F8F5F0] px-4"
            >
              <Search size={19} className="shrink-0 text-[#8A7D72]" />

              <input
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                placeholder="Search products..."
                className="min-w-0 flex-1 bg-transparent text-sm text-[#39312B] outline-none placeholder:text-[#A0958C]"
              />

              <button
                type="submit"
                className="text-sm font-semibold text-[#6B3E1E] hover:text-[#A66A32]"
              >
                Search
              </button>
            </form>
          </div>

          {query && (
            <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-[#EEE5DC] pb-5">
              <div>
                <h2 className="text-lg font-semibold text-[#39312B]">
                  Results for &quot;{query}&quot;
                </h2>

                {!loading && (
                  <p className="mt-1 text-sm text-[#8A7D72]">
                    {totalProducts} products found
                  </p>
                )}
              </div>
            </div>
          )}

          {!query && (
            <div className="flex min-h-[250px] flex-col items-center justify-center text-center">
              <Search size={35} className="mb-4 text-[#A0958C]" />

              <h2 className="text-lg font-semibold text-[#39312B]">
                What are you looking for?
              </h2>

              <p className="mt-2 text-sm text-[#8A7D72]">
                Enter a product name to explore our collection.
              </p>
            </div>
          )}

          {loading && query && (
            <div className="flex min-h-[300px] items-center justify-center gap-3 text-sm text-[#8A7D72]">
              <Loader2 size={21} className="animate-spin" />
              Searching products...
            </div>
          )}

          {!loading && error && (
            <div className="py-16 text-center">
              <p className="text-sm text-red-600">{error}</p>

              <button
                type="button"
                onClick={() => void fetchSearchResults()}
                className="mt-4 rounded-lg bg-[#6B3E1E] px-5 py-2.5 text-sm font-medium text-white"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && query && (
            <>
              <ProductGrid products={mappedProducts} />

              {totalPages > 1 && (
                <div className="mt-12 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => changePage(currentPage - 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E8DED4] text-[#6B3E1E] transition-colors hover:bg-[#F8F5F0] disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={19} />
                  </button>

                  {Array.from({ length: totalPages }, (_, index) => index + 1)
                    .filter(
                      (page) =>
                        page === 1 ||
                        page === totalPages ||
                        Math.abs(page - currentPage) <= 1,
                    )
                    .map((page, index, pages) => (
                      <span key={page} className="contents">
                        {index > 0 && pages[index - 1] !== page - 1 && (
                          <span className="px-1 text-[#8A7D72]">...</span>
                        )}

                        <button
                          type="button"
                          onClick={() => changePage(page)}
                          className={`h-10 min-w-10 rounded-lg border px-3 text-sm font-medium transition-colors ${
                            currentPage === page
                              ? "border-[#6B3E1E] bg-[#6B3E1E] text-white"
                              : "border-[#E8DED4] text-[#6B3E1E] hover:bg-[#F8F5F0]"
                          }`}
                        >
                          {page}
                        </button>
                      </span>
                    ))}

                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => changePage(currentPage + 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E8DED4] text-[#6B3E1E] transition-colors hover:bg-[#F8F5F0] disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Next page"
                  >
                    <ChevronRight size={19} />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </main>

      <Footer />
    </>
  );

}


export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <Loader2 size={24} className="animate-spin text-[#6B3E1E]" />
        </div>
      }
    >
      <SearchPageContent />
    </Suspense>
  );
}