"use client";

import { useCallback, useEffect, useState } from "react";
import { getCurrentSession } from "@/features/identity/auth-api";
import { createIdempotencyKey, w2Request, W2ApiError } from "@/features/seller/w2-catalog";
import styles from "./campaigns-console.module.css";

type Campaign = { id: string; title: string; description: string; state: string; priority: number; rowVersion: number; assetId: string; scanState: string; rightsState: string };

export function CampaignsConsole() {
  const [items, setItems] = useState<Campaign[]>([]);
  const [title, setTitle] = useState(""); const [description, setDescription] = useState(""); const [assetId, setAssetId] = useState(""); const [imageData, setImageData] = useState(""); const [rightsAttested, setRightsAttested] = useState(false);
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState(""); const [error, setError] = useState("");
  const load = useCallback(async () => { setError(""); try { const value = await w2Request<{ campaigns: Campaign[] }>(["admin", "campaigns"]); setItems(value.campaigns ?? []); } catch (reason) { setError(reason instanceof W2ApiError ? reason.message : "Campaigns could not be loaded."); } }, []);
  useEffect(() => { void load(); }, [load]);
  async function create() {
    setBusy(true); setError(""); setMessage("");
    try { const session = await getCurrentSession(); let selectedAssetId = assetId; if (!selectedAssetId && imageData) { const uploaded = await w2Request<{ id: string }>(["admin", "campaigns", "media"], { method: "POST", csrfToken: session.csrfToken, idempotencyKey: createIdempotencyKey(), body: { dataBase64: imageData, rightsAttested } }); selectedAssetId = uploaded.id; } const value = await w2Request<{ id: string }>(["admin", "campaigns"], { method: "POST", csrfToken: session.csrfToken, idempotencyKey: createIdempotencyKey(), body: { title, description, assetId: selectedAssetId, priority: 0 } }); setMessage(`Draft ${value.id} saved.`); setTitle(""); setDescription(""); setAssetId(""); setImageData(""); setRightsAttested(false); await load(); }
    catch (reason) { setError(reason instanceof W2ApiError ? reason.message : "The draft could not be saved."); } finally { setBusy(false); }
  }
  async function transition(item: Campaign, action: "publish" | "unpublish" | "archive") {
    setBusy(true); setError(""); setMessage("");
    try { const session = await getCurrentSession(); await w2Request(["admin", "campaigns", item.id, action], { method: "POST", csrfToken: session.csrfToken, idempotencyKey: createIdempotencyKey(), ifMatch: String(item.rowVersion) }); setMessage(`Campaign ${action}ed.`); await load(); }
    catch (reason) { setError(reason instanceof W2ApiError ? reason.message : "The campaign action could not be completed."); } finally { setBusy(false); }
  }
  return <main className={styles.page} aria-labelledby="campaigns-title" data-screen-id="AD-18">
    <header className={styles.header}><div><p className={styles.kicker}>EDITORIAL CMS</p><h1 id="campaigns-title">Campaigns</h1><p>Create and schedule the public stories that lead the Renivet homepage.</p></div><button type="button" onClick={() => void load()} disabled={busy}>Refresh</button></header>
    {message && <p className={styles.success} role="status">{message}</p>}{error && <p className={styles.error} role="alert">{error}</p>}
    <section className={styles.editor} aria-labelledby="new-campaign-title"><h2 id="new-campaign-title">New campaign draft</h2><label>Title<input value={title} onChange={event => setTitle(event.target.value)} /></label><label>Description<textarea value={description} onChange={event => setDescription(event.target.value)} /></label><label>Campaign image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={async event => { const file = event.target.files?.[0]; if (!file) return; const bytes = new Uint8Array(await file.arrayBuffer()); let binary = ""; bytes.forEach(byte => { binary += String.fromCharCode(byte); }); setImageData(btoa(binary)); setAssetId(""); }} /></label><label className={styles.checkbox}><input type="checkbox" checked={rightsAttested} onChange={event => setRightsAttested(event.target.checked)} />I confirm the platform owns the right to publish this image.</label><label>Existing approved image ID<input value={assetId} onChange={event => setAssetId(event.target.value)} placeholder="Optional if image is already uploaded" /></label><button type="button" onClick={() => void create()} disabled={busy || !title || !description || (!assetId && !imageData) || Boolean(imageData && !rightsAttested)}>Save draft</button></section>
    <section className={styles.list} aria-labelledby="campaign-list-title"><h2 id="campaign-list-title">Persisted campaigns</h2>{items.length === 0 ? <p>No campaign records are available.</p> : items.map(item => <article className={styles.card} key={item.id}><div><p className={styles.state}>{item.state}</p><h3>{item.title}</h3><p>{item.description}</p><small>Version {item.rowVersion} · image {item.scanState}/{item.rightsState}</small></div><div className={styles.actions}>{item.state === "DRAFT" && <button type="button" onClick={() => void transition(item, "publish")} disabled={busy}>Publish</button>}{item.state === "PUBLISHED" && <button type="button" onClick={() => void transition(item, "unpublish")} disabled={busy}>Unpublish</button>}{item.state !== "ARCHIVED" && <button type="button" onClick={() => void transition(item, "archive")} disabled={busy}>Archive</button>}</div></article>)}</section>
  </main>;
}
