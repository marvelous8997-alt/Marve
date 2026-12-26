
"use client";

import { useState } from "react";

import Navbar from "@/src/components/common/Navbar";
import Footer from "@/src/components/common/Footer";
import SaleHero from "@/src/components/common/sale/SaleHero";
import ProductCategory from "@/src/components/common/product/ProductCategory";
import SaleListing from "@/src/components/common/sale/SaleListing";
import NewsletterSection from "@/src/components/common/home/NewsletterSection";

export default function SalePage() {
  const [selectedCategoryId, setSelectedCategoryId] =
    useState("all");

  return (
    <>
      <Navbar />

      <main className="min-h-screen">
        <section className="w-full bg-[#F8F5F0]">
          <div className="mx-auto grid w-full max-w-7xl grid-cols-1 lg:grid-cols-[0.85fr_1.15fr]">
            <SaleHero />
            <ProductCategory
              selectedCategoryId={selectedCategoryId}
              onCategoryChange={setSelectedCategoryId}
            />
          </div>
        </section>

        <SaleListing
          selectedCategoryId={selectedCategoryId}
        />

        <NewsletterSection />
      </main>

      <Footer />
    </>
  );
}
