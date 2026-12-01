import { Suspense } from "react";
import { CheckoutSummary } from "@/features/storefront/customer-commerce";

export default function CheckoutPage() {
  return (
    <Suspense fallback={<main><p>Loading checkout…</p></main>}>
      <CheckoutSummary />
    </Suspense>
  );
}
