import { resolveApiBaseUrl } from "@/lib/api-url";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const maxBodyBytes = 64 * 1024;
const maxResponseBytes = 1024 * 1024;
const catalogueQueryKeys = new Set(["search", "status", "brandId", "sort", "offset", "limit"]);
const queryKeys = new Set(["q", "cursor", "limit", "categoryId", "brandId", "size", "colour", "color", "minPrice", "maxPrice", "sustainability", "sort", "reviewState", "visibility", "variantId", "locationId"]);

export function w2PortalEnabled(value = process.env.RENIVET_W2_PORTAL_ENABLED): boolean {
  return value === "true";
}

export type W2Method = "GET" | "POST" | "PATCH" | "DELETE";

/** Exact allowlist for the registered catalog APIs used by the first seller slice. */
export function resolveW2BackendPath(segments: string[], method: string): string | null {
  if (segments.some((segment) => !segment || segment === "." || segment === ".." || segment.includes("/") || segment.includes("\\"))) return null;
  if (segments[0] === "storefront" && segments.length === 2 && segments[1] === "home" && method === "GET") return "/api/v1/storefront/home";
  if (segments[0] === "storefront" && segments.length === 2 && segments[1] === "policies" && method === "GET") return "/api/v1/storefront/policies";
  if (segments[0] === "storefront" && segments.length === 2 && segments[1] === "categories" && method === "GET") return "/api/v1/storefront/categories";
  if (segments[0] === "storefront" && segments.length === 2 && segments[1] === "products" && method === "GET") return "/api/v1/storefront/products";
  if (segments[0] === "storefront" && segments.length === 3 && segments[1] === "products" && uuid.test(segments[2]!) && method === "GET") return `/api/v1/storefront/products/${segments[2]}`;
  if (segments[0] === "storefront" && segments.length === 2 && segments[1] === "personalization" && method === "GET") return "/api/v1/storefront/personalization";
  if (segments[0] === "storefront" && segments.length === 3 && segments[1] === "personalization" && segments[2] === "consent" && method === "POST") return "/api/v1/storefront/personalization/consent";
  if (segments[0] === "storefront" && segments.length === 2 && segments[1] === "personalization" && method === "DELETE") return "/api/v1/storefront/personalization";
  if (segments[0] === "storefront" && segments.length === 3 && segments[1] === "recent" && ["views", "searches"].includes(segments[2]!) && method === "POST") return `/api/v1/storefront/recent/${segments[2]}`;
  if (segments[0] === "storefront" && segments.length === 2 && segments[1] === "recent" && method === "DELETE") return "/api/v1/storefront/recent";
  if (segments[0] === "me" && segments[1] === "addresses") {
    if (segments.length === 2 && method === "GET") return "/api/v1/me/addresses";
    if (segments.length === 2 && method === "POST") return "/api/v1/me/addresses";
    if (segments.length === 3 && uuid.test(segments[2]!) && method === "PATCH") return "/api/v1/me/addresses/" + segments[2];
    if (segments.length === 4 && uuid.test(segments[2]!) && segments[3] === "default" && method === "POST") return "/api/v1/me/addresses/" + segments[2] + "/default";
    if (segments.length === 3 && uuid.test(segments[2]!) && method === "DELETE") return "/api/v1/me/addresses/" + segments[2];
    return null;
  }
  if (segments[0] === "me" && segments[1] === "orders") {
    if (segments.length === 2 && method === "GET") return "/api/v1/me/orders";
    if (segments.length === 3 && uuid.test(segments[2]!) && method === "GET") return `/api/v1/me/orders/${segments[2]}`;
    if (segments.length === 4 && uuid.test(segments[2]!) && segments[3] === "cancellation-requests" && method === "POST") return `/api/v1/me/orders/${segments[2]}/cancellation-requests`;
    return null;
  }
  if (segments[0] === "me" && segments[1] === "cart") {
    if (segments.length === 2 && method === "GET") return "/api/v1/me/cart";
    if (segments.length === 3 && segments[2] === "lines" && method === "POST") return "/api/v1/me/cart/lines";
    if (segments.length === 4 && segments[2] === "lines" && uuid.test(segments[3]!) && method === "PATCH") return "/api/v1/me/cart/lines/" + segments[3];
    if (segments.length === 4 && segments[2] === "lines" && uuid.test(segments[3]!) && method === "DELETE") return "/api/v1/me/cart/lines/" + segments[3];
    return null;
  }
  if (segments[0] === "checkout" && segments[1] === "buy-now" && segments.length === 2 && method === "POST") return "/api/v1/checkout/buy-now";
  if (segments[0] === "checkout" && segments[1] === "quotes" && segments.length === 2 && method === "POST") return "/api/v1/checkout/quotes";
  if (segments[0] === "checkout" && segments[1] === "quotes" && segments[2] === "v2" && segments.length === 3 && method === "POST") return "/api/v1/checkout/quotes/v2";
  if (segments[0] === "checkout" && segments[1] === "quotes" && segments.length === 3 && uuid.test(segments[2]!) && method === "GET") return "/api/v1/checkout/quotes/" + segments[2];
  if (segments[0] === "checkout" && segments[1] === "cod" && segments.length === 2 && method === "POST") return "/api/v1/checkout/cod";
  if (segments[0] === "checkout" && segments[1] === "payment-attempts" && segments.length === 2 && method === "POST") return "/api/v1/checkout/payment-attempts";
  if (segments[0] === "checkout" && segments[1] === "payment-attempts" && segments.length === 3 && uuid.test(segments[2]!) && method === "GET") return "/api/v1/checkout/payment-attempts/" + segments[2];
  if (segments[0] === "admin" && segments[1] === "commercial-rules" && segments.length === 2 && (method === "GET" || method === "POST")) return "/api/v1/admin/commercial-rules";
  if (segments[0] === "admin" && segments[1] === "orders") {
    if (segments.length === 2 && method === "GET") return "/api/v1/admin/orders";
    if (segments.length === 3 && uuid.test(segments[2]!) && method === "GET") return `/api/v1/admin/orders/${segments[2]}`;
    return null;
  }
  if (segments[0] === "admin" && segments[1] === "payment-exceptions" && segments.length === 2 && method === "GET") return "/api/v1/admin/payment-exceptions";
  if (segments[0] === "admin" && segments[1] === "journals" && segments.length === 2 && method === "GET") return "/api/v1/admin/journals";
  if (segments[0] === "admin" && segments[1] === "commercial-rules" && uuid.test(segments[2] ?? "") && segments[3] === "approve" && method === "POST") return "/api/v1/admin/commercial-rules/" + segments[2] + "/approve";
  if (segments[0] === "storefront" && segments[1] === "campaigns" && segments.length === 4 && uuid.test(segments[2]!) && segments[3] === "image" && method === "GET") return `/api/v1/storefront/campaigns/${segments[2]}/image`;
  if (segments[0] === "admin" && segments[1] === "campaigns") {
    if (segments.length === 2 && method === "GET") return "/api/v1/admin/campaigns";
    if (segments.length === 2 && method === "POST") return "/api/v1/admin/campaigns";
    if (segments.length === 3 && segments[2] === "media" && method === "POST") return "/api/v1/admin/campaigns/media";
    if (segments.length === 4 && uuid.test(segments[2]!) && ["publish", "unpublish", "archive"].includes(segments[3]!) && method === "POST") return `/api/v1/admin/campaigns/${segments[2]}/${segments[3]}`;
    if (segments.length === 3 && uuid.test(segments[2]!) && method === "PATCH") return `/api/v1/admin/campaigns/${segments[2]}`;
    return null;
  }
  if (segments[0] === "admin" && segments[1] === "policies") {
    if (segments.length === 2 && method === "GET") return "/api/v1/admin/policies";
    if (segments.length === 2 && method === "POST") return "/api/v1/admin/policies";
    if (segments.length === 4 && uuid.test(segments[2]!) && segments[3] === "preview" && method === "GET") return `/api/v1/admin/policies/${segments[2]}/preview`;
    if (segments.length === 4 && uuid.test(segments[2]!) && ["approve", "publish", "archive"].includes(segments[3]!) && method === "POST") return `/api/v1/admin/policies/${segments[2]}/${segments[3]}`;
    if (segments.length === 3 && uuid.test(segments[2]!) && method === "PATCH") return `/api/v1/admin/policies/${segments[2]}`;
    return null;
  }
  if (segments[0] === "brand-applications") {
    if (segments.length === 1 && method === "POST") return "/api/v1/brand-applications";
    if (segments.length === 2 && segments[1] === "mine" && method === "GET") return "/api/v1/brand-applications/mine";
    return null;
  }
  if (method === "GET" && segments.length === 2 && segments[0] === "admin" && segments[1] === "staff") {
    return "/api/v1/admin/staff";
  }
  if (method === "GET" && segments.length === 2 && segments[0] === "admin" && segments[1] === "access-audit") {
    return "/api/v1/admin/access-audit";
  }
    if (method === "GET" && segments.length === 3 && segments[0] === "admin" && segments[1] === "reviews" && segments[2] === "catalogue") {
    return "/api/v1/admin/reviews/catalogue";
  }
  if (segments[0] === "admin" && segments[1] === "reviews" && ["taxonomy", "quality", "pricing", "claims", "publishing"].includes(segments[2] ?? "")) {
    if (method === "GET" && segments.length === 3) return `/api/v1/admin/reviews/${segments[2]}`;
    if (method === "GET" && segments.length === 4 && uuid.test(segments[3]!)) return `/api/v1/admin/reviews/${segments[2]}/${segments[3]}`;
    return null;
  }
  if (segments[0] === "admin" && segments[1] === "brand-application-reviews" && segments.length === 3 && segments[2] === "reviewers" && method === "GET") {
    return "/api/v1/admin/brand-application-reviews/reviewers";
  }
  if (segments[0] === "admin" && segments[1] === "brand-application-reviews" && segments.length === 2 && method === "GET") {
    return "/api/v1/admin/brand-application-reviews";
  }
  if (segments[0] === "admin" && segments[1] === "catalog" && segments[2] === "categories" && segments.length >= 4
    && uuid.test(segments[3]!)) {
    if (segments.length === 5 && segments[4] === "schema-versions" && method === "POST") return `/api/v1/admin/catalog/categories/${segments[3]}/schema-versions`;
    if (segments.length === 5 && segments[4] === "activate" && method === "POST") return `/api/v1/admin/catalog/categories/${segments[3]}/activate`;
    if (segments.length === 7 && segments[4] === "schema-versions" && /^\d{1,6}$/.test(segments[5]!) && segments[6] === "publish" && method === "POST") {
      return `/api/v1/admin/catalog/categories/${segments[3]}/schema-versions/${segments[5]}/publish`;
    }
    return null;
  }
  if (segments[0] === "admin" && segments[1] === "catalog" && segments[2] === "categories") {
    if (segments.length === 3 && method === "GET") return "/api/v1/admin/catalog/categories";
    if (segments.length === 3 && method === "POST") return "/api/v1/admin/catalog/categories";
    if (segments.length === 4 && segments[3] === "attributes" && method === "GET") return "/api/v1/admin/catalog/categories/attributes";
    return null;
  }
  if (segments[0] === "admin" && segments[1] === "brands" && segments.length >= 4 && uuid.test(segments[2]!)) {
    const brandId = segments[2]!;
    if (segments[3] === "application-review" && segments.length === 4 && method === "POST") {
      return `/api/v1/admin/brands/${brandId}/application-review`;
    }
    if (segments[3] === "application-review" && segments.length === 5 && segments[4] === "attest" && method === "POST") {
      return `/api/v1/admin/brands/${brandId}/application-review/attest`;
    }
    if (segments[3] === "application-review" && segments.length === 5 && segments[4] === "attestations" && method === "GET") {
      return `/api/v1/admin/brands/${brandId}/application-review/attestations`;
    }
    if (segments[3] === "variant-prices" && segments.length === 6 && uuid.test(segments[4]!) && segments[5] === "decision" && method === "POST") {
      return `/api/v1/admin/brands/${brandId}/variant-prices/${segments[4]}/decision`;
    }
    if (segments[3] === "claims" && segments.length === 6 && uuid.test(segments[4]!) && segments[5] === "decision" && method === "POST") {
      return `/api/v1/admin/brands/${brandId}/claims/${segments[4]}/decision`;
    }
    if (segments[3] === "products" && segments.length === 6 && uuid.test(segments[4]!) && segments[5] === "review" && method === "POST") {
      return `/api/v1/admin/brands/${brandId}/products/${segments[4]}/review`;
    }
    if (segments[3] === "products" && segments.length === 7 && uuid.test(segments[4]!) && segments[5] === "publication"
      && ["publish", "restrict", "unpublish"].includes(segments[6]!) && method === "POST") {
      return `/api/v1/admin/brands/${brandId}/products/${segments[4]}/publication/${segments[6]}`;
    }
  }
  const [root, brandId, resource, resourceId, subresource] = segments;
  if (root !== "brands" || !brandId || !uuid.test(brandId)) return null;
  if (resource === "orders" && segments.length === 3 && method === "GET") return `/api/v1/brands/${brandId}/orders`;
  if (resource === "orders" && resourceId && uuid.test(resourceId) && segments.length === 4 && method === "GET") return `/api/v1/brands/${brandId}/orders/${resourceId}`;
  if (resource === "access" && segments.length === 3 && method === "GET") return `/api/v1/brands/${brandId}/access`;
  if (resource === "access" && resourceId === "team" && segments.length === 4 && method === "GET") return `/api/v1/brands/${brandId}/access/team`;
  if (resource === "access" && resourceId === "team-v2" && segments.length === 4 && method === "GET") return `/api/v1/brands/${brandId}/access/team-v2`;
  if (resource === "access" && resourceId === "invitations" && segments.length === 4 && method === "POST") return `/api/v1/brands/${brandId}/access/invitations`;
  if (resource === "access" && resourceId === "invitations" && segments.length === 5 && segments[4] === "accept" && method === "POST") return `/api/v1/brands/${brandId}/access/invitations/accept`;
  if (resource === "access" && resourceId === "invitations" && segments.length === 6 && uuid.test(segments[4]!) && segments[5] === "cancel" && method === "POST") return `/api/v1/brands/${brandId}/access/invitations/${segments[4]}/cancel`;
  if (resource === "access" && resourceId === "team" && segments.length === 6 && uuid.test(segments[4]!) && segments[5] === "revoke" && method === "POST") return `/api/v1/brands/${brandId}/access/team/${segments[4]}/revoke`;

  if (resource === "inventory" && resourceId && segments.length === 4 && method === "GET" && ["balances", "observations", "adjustments", "movements", "reconciliations"].includes(resourceId)) return `/api/v1/brands/${brandId}/inventory/${resourceId}`;
  if (resource === "inventory" && resourceId && segments.length === 4 && method === "POST" && ["locations", "balances", "opening-receipts", "observations", "adjustments", "movements", "cycle-counts", "transfers", "returns"].includes(resourceId)) return `/api/v1/brands/${brandId}/inventory/${resourceId}`;
  if (resource === "inventory" && resourceId === "observations" && segments.length === 6 && uuid.test(segments[4]!) && segments[5] === "propose-adjustment" && method === "POST") return `/api/v1/brands/${brandId}/inventory/observations/${segments[4]}/propose-adjustment`;
  if (resource === "inventory" && resourceId === "reconciliations" && segments.length === 6 && uuid.test(segments[4]!) && segments[5] === "resolve" && method === "POST") return `/api/v1/brands/${brandId}/inventory/reconciliations/${segments[4]}/resolve`;
  if (resource === "inventory" && resourceId === "transfers" && segments.length === 6 && uuid.test(segments[4]!) && segments[5] === "receive" && method === "POST") return `/api/v1/brands/${brandId}/inventory/transfers/${segments[4]}/receive`;
  if (resource === "media" && segments.length === 3 && method === "POST") return `/api/v1/brands/${brandId}/media/uploads`;
  if (resource === "media" && resourceId && uuid.test(resourceId) && subresource === "complete" && segments.length === 5 && method === "POST") {
    return `/api/v1/brands/${brandId}/media/${resourceId}/complete`;
  }
  if (resource === "media" && resourceId && uuid.test(resourceId) && segments.length === 4 && method === "GET") {
    return `/api/v1/brands/${brandId}/media/${resourceId}`;
  }
  if (resource === "categories" && segments.length === 3 && method === "GET") return `/api/v1/brands/${brandId}/categories`;
  if (resource === "categories" && resourceId && uuid.test(resourceId) && subresource === "attributes" && segments.length === 5 && method === "GET") {
    return `/api/v1/brands/${brandId}/categories/${resourceId}/attributes`;
  }
  if (resource === "categories" && resourceId && uuid.test(resourceId) && subresource === "schema-versions"
    && segments[5] && /^\d{1,6}$/.test(segments[5]) && segments.length === 6 && method === "GET") {
    return `/api/v1/brands/${brandId}/categories/${resourceId}/schema-versions/${segments[5]}`;
  }
  if (resource === "products" && segments.length === 3 && (method === "GET" || method === "POST")) return `/api/v1/brands/${brandId}/products`;
  if (resource === "products" && resourceId && uuid.test(resourceId) && segments.length === 4 && (method === "GET" || method === "PATCH")) {
    return `/api/v1/brands/${brandId}/products/${resourceId}`;
  }
  if (resource === "products" && resourceId && uuid.test(resourceId) && subresource === "submit" && segments.length === 5 && method === "POST") {
    return `/api/v1/brands/${brandId}/products/${resourceId}/submit`;
  }
  if (resource === "products" && resourceId && uuid.test(resourceId) && subresource === "variants" && segments.length === 5 && method === "POST") {
    return `/api/v1/brands/${brandId}/products/${resourceId}/variants`;
  }
  if (resource === "products" && resourceId && uuid.test(resourceId) && subresource === "variants" && segments[5] && uuid.test(segments[5]) && segments.length === 6 && (method === "PATCH" || method === "DELETE")) {
    return `/api/v1/brands/${brandId}/products/${resourceId}/variants/${segments[5]}`;
  }
  if (resource === "products" && resourceId && uuid.test(resourceId) && subresource === "claims" && segments.length === 5 && (method === "GET" || method === "POST")) {
    return `/api/v1/brands/${brandId}/products/${resourceId}/claims`;
  }
  if (resource === "products" && resourceId && uuid.test(resourceId) && subresource === "media" && segments.length === 5 && method === "POST") {
    return `/api/v1/brands/${brandId}/products/${resourceId}/media`;
  }
  if (resource === "products" && resourceId && uuid.test(resourceId) && subresource === "media" && segments[5] && uuid.test(segments[5]) && segments.length === 6 && (method === "PATCH" || method === "DELETE")) {
    return `/api/v1/brands/${brandId}/products/${resourceId}/media/${segments[5]}`;
  }
  if (resource === "variants" && resourceId && uuid.test(resourceId) && segments[4] === "prices" && segments.length === 5 && (method === "GET" || method === "PATCH")) {
    return `/api/v1/brands/${brandId}/variants/${resourceId}/prices`;
  }
  if (resource === "product-imports" && segments.length === 3 && method === "GET") return `/api/v1/brands/${brandId}/product-imports`;
  if (resource === "product-imports" && segments.length === 3 && method === "POST") return `/api/v1/brands/${brandId}/product-imports`;
  if (resource === "product-imports" && resourceId === "uploads" && segments.length === 4 && method === "POST") return `/api/v1/brands/${brandId}/product-imports/uploads`;
  if (resource === "product-imports" && resourceId && uuid.test(resourceId) && segments.length === 5) {
    if (subresource === "mapping" && method === "POST") return `/api/v1/brands/${brandId}/product-imports/${resourceId}/mapping`;
    if (subresource === "preview" && method === "GET") return `/api/v1/brands/${brandId}/product-imports/${resourceId}/preview`;
    if (subresource === "confirm" && method === "POST") return `/api/v1/brands/${brandId}/product-imports/${resourceId}/confirm`;
    if (subresource === "results" && method === "GET") return `/api/v1/brands/${brandId}/product-imports/${resourceId}/results`;
    if (subresource === "retry" && method === "POST") return `/api/v1/brands/${brandId}/product-imports/${resourceId}/retry`;
  }
  return null;
}

export function resolveW2TargetUrl(apiBaseUrl: string | undefined, backendPath: string): URL {
  const apiRoot = `${resolveApiBaseUrl(apiBaseUrl)}/`;
  return new URL(backendPath.replace(/^\/api\/v1\/?/, ""), apiRoot);
}

function jsonResponse(body: unknown, status: number, headers = new Headers()): Response {
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set("Cache-Control", "no-store");
  return new Response(JSON.stringify(body), { status, headers });
}

function readSessionCookie(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  const pair = cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith("__Host-renivet_session="));
  if (!pair || pair.length > 550 || /[\r\n]/.test(pair)) return null;
  const value = pair.slice("__Host-renivet_session=".length);
  return value.length > 0 && !/[;\s]/.test(value) ? pair : null;
}

export function isSameOriginMutation(request: Request): boolean {
  const origin = request.headers.get("origin");
  // Some Chromium fetches omit Sec-Fetch-Site for same-origin programmatic
  // requests. The exact Origin check below remains mandatory; when the
  // metadata header is present it must still assert same-origin.
  const fetchSite = request.headers.get("sec-fetch-site");
  if (!origin || (fetchSite !== null && fetchSite !== "same-origin")) return false;
  try {
    // DigitalOcean terminates HTTPS upstream, so request.url may use an
    // internal host. Trust only the explicitly configured public origin.
    const configured = process.env.AUTH_PROXY_PUBLIC_ORIGIN;
    let expectedOrigin = new URL(request.url).origin;
    if (configured !== undefined) {
      const publicUrl = new URL(configured);
      if (publicUrl.protocol !== "https:" || publicUrl.username || publicUrl.password
        || publicUrl.pathname !== "/" || publicUrl.search || publicUrl.hash
        || publicUrl.origin !== configured) return false;
      expectedOrigin = configured;
    }
    return origin === expectedOrigin;
  } catch { return false; }
}

async function readJsonBody(request: Request, bodyLimit = maxBodyBytes): Promise<string | Response> {
  const contentType = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (contentType !== "application/json") return jsonResponse({ code: "W2_REQUEST_INVALID", message: "The request is invalid." }, 415);
  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > bodyLimit) return jsonResponse({ code: "W2_REQUEST_INVALID", message: "The request is too large." }, 413);
  const reader = request.body?.getReader();
  if (!reader) return jsonResponse({ code: "W2_REQUEST_INVALID", message: "The request is invalid." }, 400);
  const chunks: Uint8Array[] = [];
  let byteLength = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    byteLength += value.byteLength;
    if (byteLength > bodyLimit) {
      await reader.cancel();
      return jsonResponse({ code: "W2_REQUEST_INVALID", message: "The request is too large." }, 413);
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(byteLength);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  let raw: string;
  try { raw = new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
  catch { return jsonResponse({ code: "W2_REQUEST_INVALID", message: "The request is invalid." }, 400); }
  try {
    const body: unknown = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("Expected JSON object.");
    return JSON.stringify(body);
  } catch { return jsonResponse({ code: "W2_REQUEST_INVALID", message: "The request is invalid." }, 400); }
}

export async function proxyW2Request(request: Request, segments: string[]): Promise<Response> {
  if (!w2PortalEnabled()) return jsonResponse({ code: "W2_ROUTE_UNAVAILABLE", message: "This workspace operation is unavailable." }, 404);
  const method = request.method;
  const backendPath = resolveW2BackendPath(segments, method);
  if (!backendPath) return jsonResponse({ code: "W2_ROUTE_UNAVAILABLE", message: "This workspace operation is unavailable." }, 404);

  const targetUrl = resolveW2TargetUrl(process.env.RENIVET_API_BASE_URL, backendPath);
  const seenQuery = new Set<string>();
  for (const [key, value] of new URL(request.url).searchParams) {
    const allowedKeys = backendPath === "/api/v1/admin/reviews/catalogue" ? catalogueQueryKeys : queryKeys;
    if (!allowedKeys.has(key) || seenQuery.has(key) || value.length > 2048) return jsonResponse({ code: "W2_REQUEST_INVALID", message: "The query is invalid." }, 400);
    seenQuery.add(key);
    if (key === "limit" && (!/^\d{1,3}$/.test(value) || Number(value) < 1 || Number(value) > 100)) return jsonResponse({ code: "W2_REQUEST_INVALID", message: "The query is invalid." }, 400);
    if (key === "categoryId" && !uuid.test(value)) return jsonResponse({ code: "W2_REQUEST_INVALID", message: "The query is invalid." }, 400);
    if ((key === "variantId" || key === "locationId") && !uuid.test(value)) return jsonResponse({ code: "W2_REQUEST_INVALID", message: "The query is invalid." }, 400);
    if (key === "reviewState" && !["NOT_SUBMITTED", "DRAFT", "SUBMITTED", "APPROVED", "REJECTED", "SUPERSEDED"].includes(value)) return jsonResponse({ code: "W2_REQUEST_INVALID", message: "The query is invalid." }, 400);
    if (key === "visibility" && !["PUBLIC", "PRIVATE", "RESTRICTED"].includes(value)) return jsonResponse({ code: "W2_REQUEST_INVALID", message: "The query is invalid." }, 400);
    targetUrl.searchParams.append(key, value);
  }

  let body: string | undefined;
  if (method !== "GET") {
    if (!isSameOriginMutation(request)) return jsonResponse({ code: "CSRF_VALIDATION_FAILED", message: "This request could not be verified." }, 403);
    const csrf = request.headers.get("x-csrf-token");
    const idempotencyKey = request.headers.get("idempotency-key");
    if (!csrf || csrf.length > 512 || !idempotencyKey || !/^[A-Za-z0-9._:-]{1,120}$/.test(idempotencyKey)) {
      return jsonResponse({ code: "W2_REQUEST_INVALID", message: "The request is invalid." }, 400);
    }
    const requiresIfMatch = method === "PATCH" || method === "DELETE"
      || (method === "POST" && (/\/product-imports\/[0-9a-f-]{36}\/(?:mapping|confirm|retry)$/.test(backendPath)
        || /\/products\/[0-9a-f-]{36}\/submit$/.test(backendPath)));
    if (requiresIfMatch && !request.headers.get("if-match")) return jsonResponse({ code: "W2_REQUEST_INVALID", message: "The request is invalid." }, 400);
    if (request.body !== null) {
      const result = await readJsonBody(request, backendPath === "/api/v1/admin/campaigns/media" ? 14 * 1024 * 1024 : maxBodyBytes);
      if (result instanceof Response) return result;
      body = result;
    } else if (method !== "DELETE") {
      return jsonResponse({ code: "W2_REQUEST_INVALID", message: "The request is invalid." }, 400);
    }
  }

  const upstreamHeaders = new Headers({ Accept: "application/json" });
  const cookie = readSessionCookie(request.headers.get("cookie"));
  if (cookie) upstreamHeaders.set("Cookie", cookie);
  if (body !== undefined) upstreamHeaders.set("Content-Type", "application/json");
  for (const name of ["origin", "sec-fetch-site", "x-csrf-token", "idempotency-key", "if-match", "if-none-match"]) {
    const value = request.headers.get(name);
    if (value) upstreamHeaders.set(name, value);
  }

  try {
    const upstream = await fetch(targetUrl, { method, headers: upstreamHeaders, body, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(12_000) });
    if (backendPath.startsWith("/api/v1/storefront/campaigns/") && backendPath.endsWith("/image")) {
      const contentType = upstream.headers.get("content-type") ?? "application/octet-stream";
      const bytes = await upstream.arrayBuffer();
      return new Response(bytes, { status: upstream.status, headers: new Headers({ "Content-Type": contentType, "Cache-Control": "public, max-age=60" }) });
    }
    const headers = new Headers();
    for (const name of ["etag", "cache-control"]) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }
    if (upstream.status === 304 || upstream.status === 204) return new Response(null, { status: upstream.status, headers });
    const raw = await upstream.text();
    if (new TextEncoder().encode(raw).byteLength > maxResponseBytes) {
      return jsonResponse({ code: "W2_RESPONSE_INVALID", message: "The workspace response is too large." }, 502);
    }
    try { return jsonResponse(JSON.parse(raw), upstream.status, headers); }
    catch { return jsonResponse({ code: "W2_SERVICE_UNAVAILABLE", message: "The workspace service is temporarily unavailable." }, 503); }
  } catch {
    return jsonResponse({ code: "W2_SERVICE_UNAVAILABLE", message: "The workspace service is temporarily unavailable." }, 503);
  }
}
