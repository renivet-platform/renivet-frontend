import type { Metadata } from "next";
import { CampaignsConsole } from "@/features/admin/campaigns-console";
export const metadata: Metadata = { title: "Campaigns | Renivet", robots: { index: false, follow: false } };
export default function CampaignsPage() { return <CampaignsConsole />; }
