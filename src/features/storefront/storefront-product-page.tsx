"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { w2Request } from "@/features/seller/w2-catalog";
import styles from "./storefront-home.module.css";
import { AddToBag, BuyNow } from "./customer-commerce";
type Variant = {
  id: string;
  sku: string;
  label: string;
  options?: Record<string, unknown>;
  price?: {
    amountMinor: number;
    amountPaise?: number;
    mrpMinor?: number;
    currency: string;
  } | null;
};
type Product = {
  id: string;
  title: string;
  description?: string | null;
  brandName?: string;
  variants?: Variant[];
  media?: Array<{
    id: string;
    variantId?: string | null;
    url?: string | null;
    altText?: string | null;
  }>;
  claims?: Array<{
    id: string;
    claimCode: string;
    claimText: string;
    expiresAt: string;
  }>;
  serviceability?: { state: string; message: string };
};
export function StorefrontProductPage({ productId }: { productId: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedId, setSelectedId] = useState<string>();
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    w2Request<Product>(["storefront", "products", productId])
      .then((v) => {
        if (live) {
          setProduct(v);
          setSelectedId(v.variants?.[0]?.id);
        }
      })
      .catch(() => {
        if (live) setError("This product is not available right now.");
      });
    return () => {
      live = false;
    };
  }, [productId]);
  const selected = useMemo(
    () =>
      product?.variants?.find((v) => v.id === selectedId) ??
      product?.variants?.[0],
    [product, selectedId],
  );
  if (error)
    return (
      <main className={styles.arrivals}>
        <p role="alert" className={styles.emptyCatalog}>
          {error}
        </p>
        <Link href="/">Back to shop</Link>
      </main>
    );
  if (!product)
    return (
      <main className={styles.arrivals}>
        <p role="status" className={styles.emptyCatalog}>
          Loading product…
        </p>
      </main>
    );
  const gallery = (product.media ?? []).filter(
    (media) => !media.variantId || media.variantId === selected?.id,
  );
  return (
    <main className={styles.arrivals} data-screen-id="CU-02">
      <Link href="/">← Back to shop</Link>
      <div className={styles.sectionHeading}>
        <div>
          <p className={styles.kicker}>{product.brandName ?? "RENIVET"}</p>
          <h1>{product.title}</h1>
          <p>
            {product.description ??
              "A published piece from an eligible Renivet brand."}
          </p>
        </div>
        <span className={styles.contextBadge}>PUBLISHED</span>
      </div>
      <div className={styles.productGridContext}>
        {gallery.map((media, index) =>
          media.url ? (
            <img
              className={styles.productTileImage}
              key={media.id}
              src={media.url}
              alt={media.altText ?? `${product.title} image ${index + 1}`}
            />
          ) : (
            <span
              className={styles.productTileImage}
              key={media.id}
              aria-label="Product image unavailable"
            />
          ),
        )}
      </div>
      <section className={styles.trust} aria-label="Selected SKU details">
        <article>
          <div>
            <h3>Size and colour</h3>
            <p>{selected?.sku ?? "Select a SKU"}</p>
            <select
              aria-label="Select SKU"
              value={selected?.id ?? ""}
              onChange={(event) => setSelectedId(event.currentTarget.value)}
            >
              {(product.variants ?? []).map((variant) => (
                <option value={variant.id} key={variant.id}>
                  {variant.label} · {variant.sku}
                </option>
              ))}
            </select>
          </div>
        </article>
        <article>
          <div>
            <h3>Price</h3>
            <p>
              {selected?.price
                ? `${selected.price.currency} ${(Number(selected.price.amountPaise ?? selected.price.amountMinor) / 100).toFixed(2)}`
                : "Price unavailable"}
            </p>
            {selected?.price?.mrpMinor && (
              <small>
                MRP {selected.price.currency}{" "}
                {(selected.price.mrpMinor / 100).toFixed(2)}
              </small>
            )}
            <p>
              Availability follows the published SKU and inventory authority.
            </p>
            {selected?.id ? <><AddToBag variantId={selected.id} /><BuyNow variantId={selected.id} /></> : null}
          </div>
        </article>
        <article>
          <div>
            <h3>Delivery availability</h3>
            <p>
              {product.serviceability?.state === "AVAILABLE"
                ? product.serviceability.message
                : "Unavailable until the delivery serviceability API is implemented."}
            </p>
          </div>
        </article>
      </section>
      {selected?.options && (
        <section className={styles.trust} aria-label="Fit attributes">
          <article>
            <div>
              <h3>Fit and attributes</h3>
              <p>
                {Object.entries(selected.options)
                  .map(([key, value]) => `${key}: ${String(value)}`)
                  .join(" · ")}
              </p>
            </div>
          </article>
        </section>
      )}
      {product.claims?.length && (
        <section className={styles.trust} aria-label="Verified claims">
          <article>
            <div>
              <h3>Verified claims</h3>
              {product.claims.map((claim) => (
                <p key={claim.id}>{claim.claimText}</p>
              ))}
            </div>
          </article>
        </section>
      )}
    </main>
  );
}
