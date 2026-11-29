"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { W2ApiError, w2Request } from "@/features/seller/w2-catalog";
import styles from "./brand-workspace.module.css";
import visual from "./seller-onboarding-prototype.module.css";

type AccessSummary = { brandName?: string; brandState?: string; membershipState?: string };
const setupAreas = [
  ["01", "Become a brand partner", "Your W1 application and approval state are resolved by the backend.", "Application state"],
  ["02", "Business profile", "Company identity and trading details are shown only when the authoritative onboarding service exposes them.", "Backend-controlled"],
  ["03", "Brand identity", "Brand name, logo, and identity changes remain tenant-scoped and approval-gated.", "Backend-controlled"],
  ["04", "Business documents", "Documents must be uploaded through the approved private storage flow; no public file URLs are exposed here.", "Private evidence"],
  ["05", "Payout verification", "Payout and bank verification are protected workflow steps and are not inferred from membership state.", "Approval required"],
  ["06", "Application status", "Use this page to confirm the persisted brand and membership status before entering W2 workflows.", "Live status"],
] as const;

export function BrandOnboarding({ brandId }: { brandId: string }) {
  const [access, setAccess] = useState<AccessSummary | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    w2Request<AccessSummary>(["brands", brandId, "access"])
      .then(setAccess)
      .catch((caught: unknown) => setError(caught instanceof W2ApiError ? caught.message : "Onboarding status is unavailable."));
  }, [brandId]);
  const active = access?.membershipState?.toLowerCase() === "active";
  const brandPath = `/brands/${encodeURIComponent(brandId)}`;
  return <main className={styles.page} aria-labelledby="onboarding-title" data-screen-id="SE-06"><div className={styles.shell}>
    <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href={`${brandPath}/workspace`}>Workspace</Link><span aria-hidden="true">/</span><span>Onboarding</span></nav>
    <header className={styles.header}><div><p className={styles.kicker}>BRAND ACCESS STATUS</p><h1 id="onboarding-title">{access?.brandName ? `${access.brandName} application` : "Application status"}</h1><p className={styles.subtitle}>A clear view of what the backend has approved and which workspace actions are available.</p></div><span className={styles.state}>{active ? "Active membership" : access?.membershipState ?? "Loading status"}</span></header>
    {error && <div className={styles.error} role="alert"><strong>Access status unavailable</strong><div>{error}</div></div>}
    <section className={styles.hero}><strong>Application status</strong><p>{access ? `Brand status “${access.brandState ?? "unknown"}” and membership “${access.membershipState ?? "unknown"}”.` : "Your application updates will appear here."}</p></section>
    <div className={visual.statusGrid}>
      <section className={visual.card} aria-labelledby="changes-title"><h2 id="changes-title">Application status</h2>
        <p className={visual.muted}>Your latest application and membership status are shown here. For help with your application, contact Renivet support through your usual account channel.</p>
        <span className={visual.pendingBadge}>{access?.brandState ?? "In progress"}</span>
      </section>
      <aside className={visual.card} aria-labelledby="documents-title"><h2 id="documents-title">Documents</h2>
        <p className={visual.muted}>Keep your business documents ready. Any documents requested for your application should be shared through an authorized Renivet channel.</p>
      </aside>
    </div>
    <h2 className={styles.sectionTitle}>Brand setup checklist</h2>
    <section className={styles.setupGrid} aria-label="Brand onboarding areas">
      {setupAreas.map(([number, title, detail, status]) => <article className={styles.setupCard} key={number}><div className={styles.setupCardHeader}><span className={styles.stepNumber}>{number}</span><span className={styles.tag}>{status}</span></div><h3>{title}</h3><p>{detail}</p></article>)}
    </section>
    <section className={styles.steps} aria-label="Onboarding status"><div className={styles.step}><span className={styles.stepNumber}>1</span><strong>Application review</strong><span>{access?.brandState ?? "Checking status"}</span></div><div className={styles.step}><span className={styles.stepNumber}>2</span><strong>Brand membership</strong><span>{access?.membershipState ?? "Checking status"}</span></div><div className={styles.step}><span className={styles.stepNumber}>3</span><strong>Catalogue access</strong><span>{active ? "Ready" : "Available after approval"}</span></div><div className={styles.step}><span className={styles.stepNumber}>4</span><strong>Protected actions</strong><span>Workspace actions are securely checked when you use them.</span></div></section>
    <h2 className={styles.sectionTitle}>Continue in the workspace</h2><div className={styles.actions}><Link className={`${styles.button} ${styles.primary}`} href={`${brandPath}/products`}>Open catalogue</Link><Link className={styles.button} href={`${brandPath}/imports`}>Import products</Link><Link className={styles.button} href={`${brandPath}/inventory`}>Inventory</Link></div>
    <p className={styles.footerNote}>Your workspace and application information is kept private to your brand account.</p>
  </div></main>;
}
