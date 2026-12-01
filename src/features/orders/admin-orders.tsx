"use client";
import { useEffect, useState } from "react";
type AdminOrder = { id: string; method: string; state: string; amountMinor: string | number };
type AdminOrdersResponse = { items?: AdminOrder[] };
export function AdminOrders() {
  const [data, setData] = useState<AdminOrdersResponse>({ items: [] });
  const [error, setError] = useState(false);
  useEffect(() => { fetch("/api/w2/admin/orders", { credentials: "include" }).then((r) => r.ok ? r.json() as Promise<AdminOrdersResponse> : Promise.reject()).then(setData).catch(() => setError(true)); }, []);
  const items = data.items ?? [];
  return <main style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px" }}><p style={{ letterSpacing: ".14em", fontSize: 12, color: "#58728b" }}>OPERATIONS / ORDERS</p><h1>Order operations</h1><p style={{ color: "#58728b" }}>Permissioned order hierarchy and allocation visibility. Financial state is read from the backend.</p>{error ? <p>Unable to load orders. Check your permission and try again.</p> : items.length === 0 ? <p>No orders match the current filter.</p> : <div>{items.map((o) => <article key={o.id} style={{ border: "1px solid #d7dee6", borderRadius: 16, padding: 20, margin: "12px 0", display: "flex", justifyContent: "space-between" }}><span><b>{o.id.slice(0, 8).toUpperCase()}</b><br /><small>{o.method} · {o.state}</small></span><b>₹{Number(o.amountMinor).toLocaleString("en-IN")}</b></article>)}</div>}</main>;
}
