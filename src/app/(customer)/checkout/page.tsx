import { Suspense } from "react";
import { CheckoutExperience } from "@/features/checkout/checkout-experience";

export default function CheckoutPage() {
  return (
    <Suspense fallback={<main><p>Loading checkout…</p></main>}>
      <CheckoutExperience />
    </Suspense>
  );
}
