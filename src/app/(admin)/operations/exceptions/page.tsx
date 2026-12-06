import type { Metadata } from "next";
import { AdminCommerceExceptions } from "@/features/admin/admin-commerce-exceptions";

export const metadata: Metadata = { title: "Inventory exceptions | Renivet", robots: { index: false, follow: false } };
export default function InventoryExceptionsPage() { return <AdminCommerceExceptions />; }
