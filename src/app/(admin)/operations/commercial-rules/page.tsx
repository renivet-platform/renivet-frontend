import type { Metadata } from "next";
import { CommercialRulesConsole } from "@/features/admin/commercial-rules-console";

export const metadata: Metadata = { title: "Commercial rules | Renivet", robots: { index: false, follow: false } };
export default function CommercialRulesPage() { return <CommercialRulesConsole />; }
