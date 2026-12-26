
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X, ArrowUpRight, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { getProductsService } from "@/src/services/user/product.service";
import type { UserProductWithRelations } from "@/src/types/user/product.types";

export default function SearchBar() {
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<UserProductWithRelations[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);
  const requestRef = useRef(0);

  const openSearch = () => {
    setIsOpen(true);
  };

  const closeSearch = useCallback(() => {
    setIsOpen(false);
    setSearch("");
    setProducts([]);
    setError("");
  }, []);

  const submitSearch = (value: string) => {
    const query = value.trim();

    if (!query) return;

    closeSearch();
    router.push(`/common/search?q=${encodeURIComponent(query)}`);
  };

  useEffect(() => {
    if (!isOpen) return;

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 100);

    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    const query = search.trim();

    if (!isOpen || query.length < 2) {
      setProducts([]);
      setLoading(false);
      setError("");
      return;
    }

    const requestId = ++requestRef.current;

    const timer = window.setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getProductsService({
          search: query,
          page: 1,
          limit: 6,
        });

        if (requestId !== requestRef.current) return;

        if (!response.success || !response.data) {
          setProducts([]);
          setError("Unable to search products.");
          return;
        }

        setProducts(response.data.products ?? []);
      } catch {
        if (requestId === requestRef.current) {
          setProducts([]);
          setError("Something went wrong. Please try again.");
        }
      } finally {
        if (requestId === requestRef.current) {
          setLoading(false);
        }
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
      requestRef.current += 1;
    };
  }, [search, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeSearch();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeSearch]);

  const getProductImage = (product: UserProductWithRelations) => {
    return (
      product.images?.find((image) => image.is_primary)?.image_url ||
      product.images?.[0]?.image_url ||
      "/assets/images/home/home_lifestyle.jpg"
    );
  };

  const getProductPrice = (product: UserProductWithRelations) => {
    return Number(product.price ?? 0);
  };

  return (
    <>
      <div className="border-b border-[#F3EEE8] bg-white px-4 py-3 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <button
            type="button"
            onClick={openSearch}
            className="flex h-11 w-full items-center gap-3 rounded-lg bg-[#F8F5F0] px-4 text-left text-sm text-[#8A7D72] transition-colors hover:bg-[#F3EEE8]"
          >
            <Search size={18} strokeWidth={1.6} />
            <span>Search products...</span>
          </button>
        </div>
      </div>

      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/40 px-3 pt-[8vh] backdrop-blur-[2px] sm:px-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeSearch();
          }}
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                submitSearch(search);
              }}
              className="flex items-center gap-3 border-b border-[#EEE5DC] px-4 sm:px-6"
            >
              <Search
                size={21}
                className="shrink-0 text-[#8A7D72]"
              />

              <input
                ref={inputRef}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products..."
                className="h-[64px] min-w-0 flex-1 bg-transparent text-sm text-[#39312B] outline-none placeholder:text-[#A0958C] sm:text-base"
              />

              {loading && (
                <Loader2
                  size={19}
                  className="animate-spin text-[#A66A32]"
                />
              )}

              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#8A7D72] hover:bg-[#F8F5F0]"
                >
                  <X size={17} />
                </button>
              )}

              <button
                type="button"
                onClick={closeSearch}
                aria-label="Close search"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#756B63] hover:bg-[#F8F5F0]"
              >
                <X size={20} />
              </button>
            </form>

            <div className="max-h-[65vh] overflow-y-auto p-4 sm:p-6">
              {!search.trim() && (
                <p className="py-8 text-center text-sm text-[#8A7D72]">
                  Start typing to search products
                </p>
              )}

              {search.trim().length === 1 && (
                <p className="py-8 text-center text-sm text-[#8A7D72]">
                  Please enter at least 2 characters
                </p>
              )}

              {loading && products.length === 0 && (
                <div className="flex items-center justify-center gap-2 py-8 text-sm text-[#8A7D72]">
                  <Loader2 size={18} className="animate-spin" />
                  Searching products...
                </div>
              )}

              {error && (
                <p className="py-8 text-center text-sm text-red-600">
                  {error}
                </p>
              )}

              {!loading &&
                !error &&
                search.trim().length >= 2 &&
                products.length === 0 && (
                  <p className="py-8 text-center text-sm text-[#8A7D72]">
                    No products found.
                  </p>
                )}

              {products.length > 0 && (
                <div>
                  <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-[#A0958C]">
                    Suggested Products
                  </p>

                  <div className="space-y-3">
                    {products.map((product) => (
                      <Link
                        key={product.uuid}
                        href={`/common/products/${product.slug}`}
                        onClick={closeSearch}
                        className="flex items-center gap-4 rounded-xl p-2 transition-colors hover:bg-[#F8F5F0]"
                      >
                        <div className="relative h-[68px] w-[68px] shrink-0 overflow-hidden rounded-lg bg-[#F8F5F0]">
                          <Image
                            src={getProductImage(product)}
                            alt={product.name}
                            fill
                            sizes="68px"
                            className="object-cover"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-medium text-[#39312B]">
                            {product.name}
                          </h3>

                          <p className="mt-1 text-sm font-semibold text-[#6B3E1E]">
                            ₹{getProductPrice(product).toLocaleString("en-IN")}
                          </p>
                        </div>

                        <ArrowUpRight
                          size={18}
                          className="shrink-0 text-[#A0958C]"
                        />
                      </Link>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => submitSearch(search)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[#6B3E1E] px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-[#543017]"
                  >
                    View all results
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
