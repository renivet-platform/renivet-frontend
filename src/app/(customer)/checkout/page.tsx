import { Suspense } from "react";
import { AuthoritativeCheckout } from "@/features/checkout/authoritative-checkout";

export default function CheckoutPage() {
  return (
    <Suspense fallback={<main><p>Loading checkout…</p></main>}>
      <AuthoritativeCheckout />
    </Suspense>
  );
}
