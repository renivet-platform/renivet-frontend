export const MAX_GUEST_RECENT = 20;
export const GUEST_RETENTION_DAYS = 90;

export type GuestRecent = { productId: string; viewedAt: string };

export function normalizeGuestSearch(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const normalized = value.trim().replace(/\s+/g, " ").toLocaleLowerCase();
  return normalized && normalized.length <= 200 ? normalized : null;
}

export function pruneGuestRecent(items: readonly GuestRecent[], now = Date.now()): GuestRecent[] {
  const cutoff = now - GUEST_RETENTION_DAYS * 24 * 60 * 60 * 1000;
  return items.filter(item => { const time = Date.parse(item.viewedAt); return Number.isFinite(time) && time >= cutoff && time <= now; }).sort((a, b) => Date.parse(b.viewedAt) - Date.parse(a.viewedAt)).slice(0, MAX_GUEST_RECENT);
}

const CONSENT_KEY = "renivet:guest-personalization-consent";
const HISTORY_KEY = "renivet:guest-recent-products";

export function setGuestConsent(granted: boolean): void { if (typeof window === "undefined") return; try { window.localStorage.setItem(CONSENT_KEY, granted ? "granted" : "withdrawn"); if (!granted) window.localStorage.removeItem(HISTORY_KEY); } catch { /* browser storage can be unavailable */ } }

export function recordGuestView(productId: string, now = Date.now()): void {
  if (typeof window === "undefined" || window.localStorage.getItem(CONSENT_KEY) !== "granted" || !/^[0-9a-f-]{36}$/i.test(productId)) return;
  try { const prior = JSON.parse(window.localStorage.getItem(HISTORY_KEY) ?? "[]") as GuestRecent[]; window.localStorage.setItem(HISTORY_KEY, JSON.stringify(pruneGuestRecent([{ productId, viewedAt: new Date(now).toISOString() }, ...prior.filter(item => item.productId !== productId)], now))); } catch { /* browser storage can be unavailable */ }
}

export function clearGuestHistory(): void { if (typeof window === "undefined") return; try { window.localStorage.removeItem(HISTORY_KEY); window.localStorage.setItem(CONSENT_KEY, "withdrawn"); } catch { /* browser storage can be unavailable */ } }
