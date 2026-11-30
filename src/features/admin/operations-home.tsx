"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AuthApiError, getCurrentSession } from "@/features/identity/auth-api";
import { W2ApiError, w2Request } from "@/features/seller/w2-catalog";
import styles from "./operations-home.module.css";

type QueueId = "quality" | "claims" | "pricing" | "publishing" | "taxonomy" | "applications" | "campaigns" | "policies";
type QueueCard = { id: QueueId; title: string; description: string; href: string; state: "loading" | "ready" | "error"; returned?: number; error?: string };
const baseCards: Array<Omit<QueueCard, "state" | "returned" | "error">> = [
  { id: "applications", title: "Brand applications", description: "Persisted application reviews.", href: "/brand-approvals" },
  { id: "quality", title: "Product quality", description: "Submitted revisions awaiting review.", href: "/operations/quality" },
  { id: "claims", title: "Claims & evidence", description: "Claims requiring independent evidence review.", href: "/operations/claims" },
  { id: "pricing", title: "Pricing", description: "Price proposals awaiting approval.", href: "/operations/pricing" },
  { id: "publishing", title: "Publishing", description: "Approved revisions ready for publish or restriction.", href: "/operations/publishing" },
  { id: "taxonomy", title: "Taxonomy", description: "Schema versions awaiting independent review.", href: "/operations/taxonomy" },
  { id: "campaigns", title: "Campaigns", description: "Public homepage stories and scheduling.", href: "/operations/campaigns" },
  { id: "policies", title: "Policies", description: "Versioned public policy drafts and approvals.", href: "/operations/policies" },
];

function safeError(error: unknown) {
  const status = error instanceof W2ApiError || error instanceof AuthApiError ? error.status : 0;
  if (status === 401) return "Your session expired. Sign in again to continue.";
  if (status === 403) return "Your account cannot view this review queue.";
  if (status === 503 || status === 0) return "This queue is temporarily unavailable.";
  return "The queue could not be loaded.";
}

export function OperationsHome() {
  const [cards, setCards] = useState<QueueCard[]>(baseCards.map((card) => ({ ...card, state: "loading" })));
  const [sessionError, setSessionError] = useState("");
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setSessionError("");
    setCards(baseCards.map((card) => ({ ...card, state: "loading" })));
    try {
      await getCurrentSession();
    } catch (error) {
      if (currentRequest === requestId.current) {
        setSessionError(safeError(error));
        setCards(baseCards.map((card) => ({ ...card, state: "error", error: safeError(error) })));
      }
      return;
    }
    const results = await Promise.allSettled(baseCards.map((card) => card.id === "campaigns"
      ? w2Request<{ campaigns: unknown[] }>(["admin", "campaigns"])
      : card.id === "policies"
      ? w2Request<{ policies: unknown[] }>(["admin", "policies"])
      : card.id === "applications"
      ? w2Request<{ items: unknown[] }>(["admin", "brand-application-reviews"])
      : w2Request<{ items?: unknown[] }>(["admin", "reviews", card.id], { query: { limit: "100" } })));
    if (currentRequest !== requestId.current) return;
    setCards(baseCards.map((card, index) => {
      const result = results[index]!;
      if (result.status === "rejected") {
        return { ...card, state: "error", error: safeError(result.reason) };
      }
      const payload = result.value as { campaigns?: unknown[]; policies?: unknown[]; items?: unknown[] };
      const records = card.id === "campaigns" ? payload.campaigns : card.id === "policies" ? payload.policies : payload.items;
      if (!Array.isArray(records)) {
        return { ...card, state: "error", error: "The queue could not be loaded." };
      }
      return { ...card, state: "ready", returned: records.length };
    }));
  }, []);

  useEffect(() => { void load(); return () => { requestId.current += 1; }; }, [load]);

  return <main className={styles.page} aria-labelledby="operations-home-title" data-screen-id="AD-02">
    <header className={styles.header}>
      <div><h1 id="operations-home-title">Operations home</h1><p>Review brand applications and catalogue changes.</p></div>
      <button className={styles.refresh} type="button" onClick={() => void load()}>Refresh queues</button>
    </header>
    {sessionError && <p className={styles.error} role="alert">{sessionError}</p>}
    <section className={styles.grid} aria-label="Operations queues" aria-live="polite">
      {cards.map(card => {
        const count = card.state === "ready" ? card.returned : undefined;
        return <article className={styles.card} key={card.id}>
          <h2>{card.title}</h2>
          <p>{card.description}</p>
          {count !== undefined && <p className={styles.state}>
            {count === 0 ? "No records to review." : <><strong className={styles.metric}>{count}</strong> on the first page</>}
          </p>}
          {card.state === "loading" && <p className={styles.state}>Loading queue…</p>}
          {card.state === "error" && <p className={styles.error}>{card.error}</p>}
          <Link href={card.href}>Open {card.title.toLowerCase()} <span aria-hidden="true">→</span></Link>
        </article>;
      })}
    </section>
  </main>;
}
