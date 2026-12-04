"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { W2ApiError, w2Request } from "@/features/seller/w2-catalog";
import styles from "./admin-module-empty.module.css";

type AdminModuleKind = "bank" | "staff" | "exceptions" | "privacy" | "audit";

const modules: Record<AdminModuleKind, { id: string; title: string; description: string }> = {
  bank: { id: "AD-05", title: "Bank verification", description: "Review payout account verification for brand applications." },
  staff: { id: "AD-06", title: "Staff and access", description: "Manage staff access using the permissions assigned to your account." },
  exceptions: { id: "AD-09", title: "Inventory exceptions", description: "Review inventory records and reconciliation work." },
  privacy: { id: "AD-19", title: "Privacy requests", description: "Review customer privacy requests." },
  audit: { id: "AD-20", title: "Audit log", description: "Review recorded operations activity." },
};

export function AdminModuleEmptyScreen({ kind }: { kind: AdminModuleKind }) {
  const item = modules[kind];
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const endpoint = useMemo(() => kind === "exceptions" ? ["admin", "stock-exceptions"] : kind === "privacy" ? ["admin", "privacy-requests"] : kind === "audit" ? ["admin", "audit"] : kind === "staff" ? ["admin", "staff"] : ["admin", "bank-verification"], [kind]);
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const result = await w2Request<{ items?: Array<Record<string, unknown>> }>(endpoint, { query: { limit: "50" } }); setRows(Array.isArray(result.items) ? result.items : []); }
    catch (reason) { setRows([]); setError(reason instanceof W2ApiError && reason.status === 403 ? "Your account is not permitted to view this workspace." : "This workspace is temporarily offline."); }
    finally { setLoading(false); }
  }, [endpoint]);
  useEffect(() => { void load(); }, [load]);
  const visible = useMemo(() => { const needle = query.trim().toLowerCase(); return needle ? rows.filter(row => JSON.stringify(row).toLowerCase().includes(needle)) : rows; }, [query, rows]);
  return <main className={styles.page} data-screen-id={item.id} aria-labelledby="admin-module-title">
    <header className={styles.header}>
      <div><h1 id="admin-module-title">{item.title}</h1><p>{item.description}</p></div>
      <Link className={styles.secondaryAction} href="/operations">Operations home</Link>
    </header>
    <section className={styles.moduleCard} aria-labelledby="operations-guidance-title">
      <div className={styles.header}><div><h2 id="operations-guidance-title">{item.title} queue</h2><p>Live records are loaded from the permissioned operations API.</p></div><div><button className={styles.secondaryAction} type="button" onClick={() => void load()} disabled={loading}>Refresh</button><Link className={styles.secondaryAction} href="/operations">Operations home</Link></div></div>
      <label htmlFor="admin-module-filter">Filter records</label><input id="admin-module-filter" value={query} onChange={event => setQuery(event.currentTarget.value)} placeholder="Search by reference or status" />
      {loading ? <p role="status">Loading authorized records…</p> : error ? <p role="alert">{error} <button type="button" onClick={() => void load()}>Retry</button></p> : visible.length === 0 ? <p>No matching records were returned.</p> : <div className={styles.tableWrap}><table><thead><tr><th>Reference</th><th>Status</th><th>Updated</th></tr></thead><tbody>{visible.map((row, index) => <tr key={String(row.id ?? index)}><td>{String(row.id ?? row.reference ?? "—")}</td><td>{String(row.status ?? row.state ?? "—")}</td><td>{String(row.updatedAt ?? row.createdAt ?? "—")}</td></tr>)}</tbody></table></div>}
    </section>
  </main>;
}
