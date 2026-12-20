"use client";

import { InteractiveMenuBook } from "@/components/menu/InteractiveMenuBook";
import { BudgetSlider } from "@/components/budget/BudgetSlider";
import { OfferCarousel } from "@/components/offers/OfferCarousel";

export default function DiscoverPage() {
  return (
    <div className="space-y-4">
      <InteractiveMenuBook />
      <BudgetSlider />
      <OfferCarousel />
    </div>
  );
}
