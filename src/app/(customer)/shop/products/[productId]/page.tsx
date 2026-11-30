import type { Metadata } from "next";
import { StorefrontProductPage } from "@/features/storefront/storefront-product-page";

export const metadata: Metadata = { title: "Product details | Renivet" };
export default async function ShopProductPage({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  return <StorefrontProductPage productId={productId} />;
}
