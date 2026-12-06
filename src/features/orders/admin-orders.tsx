"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
type AdminOrder = { id: string; method: string; state: string; amountMinor: string | number };
type AdminOrdersResponse = { items?: AdminOrder[] };
export function AdminOrders() {
  const [data, setData] = useState<AdminOrdersResponse>({ items: [] });
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState<Record<string, unknown> | null>(null);
  useEffect(() => { fetch("/api/w2/admin/orders", { credentials: "include" }).then((r) => r.ok ? r.json() as Promise<AdminOrdersResponse> : Promise.reject()).then(setData).catch(() => setError(true)); }, []);
  const items = data.items ?? [];
  return <main style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px" }}><p style={{ letterSpacing: ".14em", fontSize: 12, color: "#58728b" }}>OPERATIONS / ORDERS</p><h1>Order operations</h1><p style={{ color: "#58728b" }}>Permissioned order hierarchy and allocation visibility. Financial state is read from the backend.</p><nav aria-label="Commerce administration" style={{ display: "flex", gap: 12, flexWrap: "wrap", margin: "20px 0" }}><Link href="/operations/exceptions">Exceptions and journals</Link><Link href="/operations/commercial-rules">Commercial configuration</Link></nav>{error ? <p role="alert">Unable to load orders. Check your permission and try again.</p> : items.length === 0 ? <p>No orders match the current filter.</p> : <div>{items.map((o) => <button type="button" key={o.id} onClick={async()=>{const r=await fetch(`/api/w2/admin/orders/${o.id}`,{credentials:"include"}); if(r.ok) setSelected(await r.json());}} style={{ width:"100%", textAlign:"left", border: "1px solid #d7dee6", borderRadius: 16, padding: 20, margin: "12px 0", display: "flex", justifyContent: "space-between", background:"white" }}><span><b>{o.id.slice(0, 8).toUpperCase()}</b><br /><small>{o.method} · {o.state}</small></span><b>₹{(Number(o.amountMinor) / 100).toLocaleString("en-IN", {minimumFractionDigits:2})}</b></button>)}</div>}{selected ? <section aria-labelledby="admin-order-detail" style={{ marginTop:24, padding:20, borderTop:"1px solid #d7dee6" }}><h2 id="admin-order-detail">Order detail</h2><pre style={{ whiteSpace:"pre-wrap" }}>{JSON.stringify(selected,null,2)}</pre><button type="button" onClick={()=>setSelected(null)}>Close detail</button></section> : null}</main>;
}
