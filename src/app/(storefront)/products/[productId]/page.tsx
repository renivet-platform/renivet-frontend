import { StorefrontProductPage } from "@/features/storefront/storefront-product-page";
export default async function ProductPage({ params }: { params: Promise<{ productId: string }> }) { return <StorefrontProductPage productId={(await params).productId} />; }
