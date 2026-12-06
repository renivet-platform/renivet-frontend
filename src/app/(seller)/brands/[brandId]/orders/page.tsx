import { BrandOrders } from "@/features/seller/brand-orders";
export default async function BrandOrdersPage({ params }: { params: Promise<{ brandId: string }> }) { const { brandId } = await params; return <BrandOrders brandId={brandId} />; }
