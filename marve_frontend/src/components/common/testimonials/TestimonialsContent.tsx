
"use client";

import useTestimonial from "@/src/hooks/user/useTestimonial";

import TestimonialsStats from "@/src/components/common/testimonials/TestimonialsStats";
import TestimonialsGrid from "@/src/components/common/testimonials/TestimonialsGrid";

export default function TestimonialsContent() {
  const {
    testimonials,
    isLoading,
    error,
    refreshTestimonials,
  } = useTestimonial();

  return (
    <>
      <TestimonialsStats
        testimonials={testimonials}
        isLoading={isLoading}
      />

      <TestimonialsGrid
        testimonials={testimonials}
        isLoading={isLoading}
        error={error}
        onRetry={() => {
          void refreshTestimonials();
        }}
      />
    </>
  );
}
