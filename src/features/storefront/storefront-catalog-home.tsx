"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./storefront-home.module.css";
import { w2Request } from "@/features/seller/w2-catalog";
type Product = {
  id: string;
  title: string;
  brandName?: string;
  price?: {
    amountMinor: number;
    amountPaise?: number;
    currency: string;
  } | null;
  hasVerifiedSustainability?: boolean;
  media?: Array<{ url?: string }>;
};
type Result = {
  items: Product[];
  nextCursor?: string | null;
  suggestions?: string[];
};
export function StorefrontCatalogHome() {
  const [items, setItems] = useState<Product[]>([]);
  const [query, setQuery] = useState("");
  const [brandId, setBrandId] = useState("");
  const [size, setSize] = useState("");
  const [colour, setColour] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sustainability, setSustainability] = useState(false);
  const [sort, setSort] = useState("newest");
  const [cursor, setCursor] = useState<string | undefined>();
  const [nextCursor, setNextCursor] = useState<string | null>();
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError("");
      const q: Record<string, string> = { limit: "12", sort };
      if (query.trim()) q.q = query.trim();
      if (brandId) q.brandId = brandId;
      if (size) q.size = size;
      if (colour) q.colour = colour;
      if (minPrice) q.minPrice = minPrice;
      if (maxPrice) q.maxPrice = maxPrice;
      if (sustainability) q.sustainability = "verified";
      if (cursor) q.cursor = cursor;
      w2Request<Result>(["storefront", "products"], {
        query: q,
        signal: controller.signal,
      })
        .then((v) => {
          if (live) {
            setItems(v.items ?? []);
            setNextCursor(v.nextCursor ?? null);
            setSuggestions(v.suggestions ?? []);
          }
        })
        .catch((e) => {
          if (live && e?.name !== "AbortError")
            setError(
              "The catalogue is temporarily unavailable. Try again shortly.",
            );
        })
        .finally(() => {
          if (live) setLoading(false);
        });
    }, 180);
    return () => {
      live = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [
    query,
    brandId,
    size,
    colour,
    minPrice,
    maxPrice,
    sustainability,
    sort,
    cursor,
  ]);
  function reset() {
    setQuery("");
    setBrandId("");
    setSize("");
    setColour("");
    setMinPrice("");
    setMaxPrice("");
    setSustainability(false);
    setSort("newest");
    setCursor(undefined);
  }
  return (
    <section className={styles.arrivals} aria-labelledby="arrivals-title">
      <div className={styles.sectionHeading}>
        <div>
          <p className={styles.kicker}>THE SHOP</p>
          <h2 id="arrivals-title">New arrivals</h2>
          <p>Browse published pieces from eligible brands.</p>
        </div>
        <span className={styles.contextBadge}>LIVE CATALOGUE</span>
      </div>
      <div className={styles.searchRow}>
        <label className={styles.searchBox}>
          <span aria-hidden="true">⌕</span>
          <span className={styles.visuallyHidden}>
            Search products and brands
          </span>
          <input
            type="search"
            placeholder="Search kurtas, sarees, brands…"
            value={query}
            onChange={(e) => {
              setCursor(undefined);
              setQuery(e.currentTarget.value);
            }}
          />
        </label>
      </div>
      <div className={styles.filters} aria-label="Catalogue filters">
        <label>
          Brand ID
          <input
            value={brandId}
            onChange={(e) => {
              setCursor(undefined);
              setBrandId(e.currentTarget.value);
            }}
            placeholder="Optional brand"
          />
        </label>
        <label>
          Size
          <input
            value={size}
            onChange={(e) => {
              setCursor(undefined);
              setSize(e.currentTarget.value);
            }}
            placeholder="M"
          />
        </label>
        <label>
          Colour
          <input
            value={colour}
            onChange={(e) => {
              setCursor(undefined);
              setColour(e.currentTarget.value);
            }}
            placeholder="Blue"
          />
        </label>
        <label>
          Min price
          <input
            inputMode="numeric"
            value={minPrice}
            onChange={(e) => {
              setCursor(undefined);
              setMinPrice(e.currentTarget.value);
            }}
            placeholder="₹"
          />
        </label>
        <label>
          Max price
          <input
            inputMode="numeric"
            value={maxPrice}
            onChange={(e) => {
              setCursor(undefined);
              setMaxPrice(e.currentTarget.value);
            }}
            placeholder="₹"
          />
        </label>
        <label>
          Sort
          <select
            value={sort}
            onChange={(e) => {
              setCursor(undefined);
              setSort(e.currentTarget.value);
            }}
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price low to high</option>
            <option value="price_desc">Price high to low</option>
            <option value="title">Title</option>
          </select>
        </label>
        <label className={styles.filterCheck}>
          <input
            type="checkbox"
            checked={sustainability}
            onChange={(e) => {
              setCursor(undefined);
              setSustainability(e.currentTarget.checked);
            }}
          />{" "}
          Verified sustainability
        </label>
        <button type="button" onClick={reset}>
          Clear filters
        </button>
      </div>
      {error && (
        <p role="alert" className={styles.emptyCatalog}>
          {error}
          <button type="button" onClick={() => setCursor(cursor)}>
            Retry
          </button>
        </p>
      )}
      {loading && (
        <p role="status" className={styles.emptyCatalog}>
          Loading published pieces…
        </p>
      )}
      {!loading && !error && !items.length && (
        <p className={styles.emptyCatalog}>
          No published pieces found. Try a different search or filter.
        </p>
      )}
      {!loading && !error && !items.length && suggestions.length > 0 && (
        <p role="status">Suggestions: {suggestions.join(", ")}</p>
      )}
      <div
        className={styles.productGridContext}
        aria-label="Published products"
      >
        {items.map((product) => (
          <Link
            className={styles.productTile}
          href={`/shop/products/${product.id}`}
            key={product.id}
          >
            <span
              className={styles.productTileImage}
              aria-hidden="true"
              style={
                product.media?.[0]?.url
                  ? { backgroundImage: `url(${product.media[0].url})` }
                  : undefined
              }
            />
            <strong>{product.title}</strong>
            <small>
              {product.brandName ?? "Renivet brand"}
              {product.price
                ? ` · ${product.price.currency} ${(Number(product.price.amountPaise ?? product.price.amountMinor) / 100).toFixed(2)}`
                : ""}
              {product.hasVerifiedSustainability ? " · Verified claim" : ""}
            </small>
          </Link>
        ))}
      </div>
      {(cursor || nextCursor) && (
        <nav aria-label="Product pages" className={styles.actions}>
          {cursor && (
            <button
              type="button"
              className={styles.secondary}
              onClick={() => setCursor(undefined)}
            >
              Previous
            </button>
          )}
          {nextCursor && (
            <button
              type="button"
              className={styles.primary}
              onClick={() => setCursor(nextCursor)}
            >
              Next
            </button>
          )}
        </nav>
      )}
    </section>
  );
}
