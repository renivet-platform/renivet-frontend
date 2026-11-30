"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { w2Request, W2ApiError } from "@/features/seller/w2-catalog";
import type { components } from "@/generated/renivet-api";
import { reviewQueuePath } from "./admin-route-utils";
import styles from "./catalogue-review.module.css";

type Catalogue = components["schemas"]["CatalogueReviewResponseDto"];
type Product = components["schemas"]["CatalogueReviewRowDto"];
const columns = [
  { key: "name", label: "Product / style" },
  { key: "brand", label: "Brand" },
  { key: "category", label: "Category" },
  { key: "skus", label: "SKUs" },
  { key: "available", label: "Available" },
  { key: "status", label: "Status" },
  { key: "action", label: "Action" },
] as const;
type Column = typeof columns[number]["key"];
type OrderBy = Exclude<Column, "action">;
type Sort = "newest" | OrderBy | `${OrderBy}-desc`;
const statuses: Record<Product["publicationState"], string> = {
  DRAFT: "Draft", INCOMPLETE: "Incomplete", PENDING_REVIEW: "Pending",
  APPROVED: "Approved", PUBLISHED: "Published", RE_REVIEW: "Re-review",
  REJECTED: "Rejected", RESTRICTED: "Restricted", ARCHIVED: "Archived",
};
type View = {
  search: string;
  status: string;
  brandId: string;
  sort: Sort;
  size: number;
  columns: Column[];
};
const defaultView: View = {
  search: "", status: "", brandId: "", sort: "newest", size: 20,
  columns: columns.map(column => column.key),
};
const savedViews = new Map<string, Array<{ name: string; view: View }>>();
const metrics = [
  ["products", "Products"], ["published", "Published"], ["pending", "Pending review"], ["draft", "Draft"],
] as const;

function loadCatalogue(view: View, offset: number, signal: AbortSignal, limit = view.size) {
  return w2Request<Catalogue>(["admin", "reviews", "catalogue"], {
    query: {
      search: view.search.trim(), status: view.status, ...(view.brandId && { brandId: view.brandId }),
      sort: view.sort, limit: String(limit), offset: String(offset),
    },
    signal,
  });
}

function message(error: unknown) {
  if (error instanceof W2ApiError && error.status === 403) return "Your account does not have access to catalogue review.";
  if (error instanceof W2ApiError && error.status === 401) return "Your session expired. Sign in again to continue.";
  return "The catalogue request could not be completed. Try again.";
}

function csvCell(value: string): string {
  const safe = /^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"', '""') + '"';
}

function productCsv(product: Product): string {
  return [product.title, product.styleCode, product.brandName, product.categoryLabel,
    String(product.skuCount), String(product.available ?? ""), statuses[product.publicationState]].map(csvCell).join(",");
}

export function CatalogueReview({ userId }: { userId: string }) {
  const [view, setView] = useState(defaultView);
  const [page, setPage] = useState(0);
  const [data, setData] = useState<Catalogue | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [selected, setSelected] = useState(new Set<string>());
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const [views, setViews] = useState(() => savedViews.get(userId) ?? []);
  const [edit, setEdit] = useState<"columns" | "views" | Product>("columns");
  const [columnDraft, setColumnDraft] = useState(defaultView.columns);
  const [viewName, setViewName] = useState("");
  const [dialogError, setDialogError] = useState("");
  const modal = useRef<HTMLDialogElement>(null);
  const currentExport = useRef<AbortController | null>(null);
  const selectPage = useRef<HTMLInputElement>(null);

  const { search, status, brandId, sort, size } = view;
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      loadCatalogue({ ...defaultView, search, status, brandId, sort, size }, page * size, controller.signal)
        .then(result => {
          if (controller.signal.aborted) return;
          const lastPage = Math.max(0, Math.ceil(result.total / size) - 1);
          if (page > lastPage) { setPage(lastPage); return; }
          setData(result);
          setBusy(false);
        })
        .catch((cause: unknown) => {
          if (controller.signal.aborted) return;
          setError(message(cause));
          setBusy(false);
        });
    }, 180);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [search, status, brandId, sort, size, page, retry]);
  useEffect(() => () => currentExport.current?.abort(), []);

  const rows = data?.items ?? [];
  const allSelected = rows.length > 0 && rows.every(row => selected.has(row.productId));
  const someSelected = rows.some(row => selected.has(row.productId));
  useEffect(() => {
    if (selectPage.current) selectPage.current.indeterminate = someSelected && !allSelected;
  }, [someSelected, allSelected, busy]);

  function updateView(next: View) {
    if (next.search !== search || next.status !== status || next.brandId !== brandId) setSelected(new Set());
    const changed = next.search !== search || next.status !== status || next.brandId !== brandId
      || next.sort !== sort || next.size !== size;
    if (changed) {
      setBusy(true);
      setError("");
      setPage(0);
    }
    setView(next);
  }
  function movePage(next: number) {
    setBusy(true);
    setPage(next);
  }
  function refresh() {
    setBusy(true);
    setError("");
    setRetry(value => value + 1);
  }
  function toggleRows(products: Product[], checked: boolean) {
    setSelected(previous => {
      const next = new Set(previous);
      for (const row of products) {
        if (checked) next.add(row.productId);
        else next.delete(row.productId);
      }
      return next;
    });
  }
  function openDialog(target: typeof edit) {
    setEdit(target);
    setDialogError("");
    setViewName("");
    setColumnDraft(view.columns);
    modal.current?.showModal();
  }
  function storeViews(next: typeof views) {
    savedViews.set(userId, next);
    setViews(next);
  }
  async function exportRows() {
    const controller = new AbortController();
    currentExport.current = controller;
    setExporting(true);
    setExportError("");
    try {
      const csv = ["Product,Style,Brand,Category,SKUs,Available,Status"];
      const ids = new Set<string>();
      const limit = 100;
      for (let offset = 0; ; offset += limit) {
        const result = await loadCatalogue(view, offset, controller.signal, limit);
        for (const row of result.items) {
          if (ids.has(row.productId) || (selected.size && !selected.has(row.productId))) continue;
          ids.add(row.productId);
          csv.push(productCsv(row));
        }
        if (offset + limit >= result.total || result.items.length < limit || (selected.size && ids.size === selected.size)) break;
      }
      if (controller.signal.aborted) return;
      const href = URL.createObjectURL(new Blob([csv.join("\r\n")], { type: "text/csv;charset=utf-8" }));
      const anchor = document.createElement("a");
      anchor.href = href;
      anchor.download = "renivet-catalogue-review.csv";
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
    } catch (cause) {
      if (!controller.signal.aborted) setExportError(message(cause));
    } finally {
      if (!controller.signal.aborted) setExporting(false);
    }
  }

  const total = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / size));
  const filtered = Boolean(search || status || brandId || sort !== "newest");
  const visibleColumns = columns.filter(column => view.columns.includes(column.key));
  const readable = !busy && !error;
  const dialogTitle = edit === "columns" ? "Visible columns" : edit === "views" ? "Saved views" : edit.title;

  function cell(row: Product, column: Column) {
    switch (column) {
      case "name": return <><strong>{row.title}</strong><small>{row.styleCode}</small></>;
      case "brand": return row.brandName;
      case "category": return row.categoryLabel;
      case "skus": return row.skuCount;
      case "available": return row.available ?? <span aria-label="Stock unavailable">&mdash;</span>;
      case "status": return <span className={styles.status} data-state={row.publicationState}>{statuses[row.publicationState]}</span>;
      case "action": return row.revisionId
        ? <Link className={styles.button} href={reviewQueuePath("quality", row.revisionId)}>Review</Link>
        : <button type="button" onClick={() => openDialog(row)}>View product</button>;
    }
  }

  return <main className={styles.catalogue} data-screen-id="AD-08A" aria-labelledby="catalogue-review-title">
    <header className={styles.heading}>
      <div><h1 id="catalogue-review-title">Catalogue review</h1><p>Inspect revisions and approve or return products for correction.</p></div>
      <button type="button" onClick={refresh} disabled={busy}>Refresh</button>
    </header>
    {data && !error && <dl className={styles.metrics}>{metrics.map(([key, label]) => <div key={key}>
      <dt>{label}</dt><dd>{data.summary[key].toLocaleString()}</dd>
    </div>)}</dl>}
    <section className={styles.panel} aria-label="Catalogue products">
      <div className={styles.tools}>
        <div className={styles.filters}>
          <input type="search" aria-label="Search records" placeholder="Search records…" value={search} maxLength={160}
            onChange={event => updateView({ ...view, search: event.target.value })} />
          <select aria-label="Status" value={status} onChange={event => updateView({ ...view, status: event.target.value })}>
            <option value="">All status</option>
            {Object.entries(statuses).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
          </select>
          <select aria-label="Brand" value={brandId} onChange={event => updateView({ ...view, brandId: event.target.value })}>
            <option value="">All brand</option>
            {data?.brands.map(brand => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
          </select>
          <select aria-label="Sort records" value={sort === "name" || sort === "name-desc" ? sort : "newest"}
            onChange={event => updateView({ ...view, sort: event.target.value as Sort })}>
            <option value="newest">Default order</option><option value="name">A–Z</option><option value="name-desc">Z–A</option>
          </select>
          {filtered && <button className={styles.textButton} type="button"
            onClick={() => updateView({ ...view, search: "", status: "", brandId: "", sort: "newest" })}>Clear filters</button>}
        </div>
        <div className={styles.commands}>
          {readable && <span className={styles.count} aria-live="polite">{total} of {data?.summary.products ?? 0} records</span>}
          <select aria-label="Rows per page" value={size} onChange={event => updateView({ ...view, size: Number(event.target.value) })}>
            {[10, 20, 50].map(limit => <option key={limit} value={limit}>{limit} / page</option>)}
          </select>
          <button type="button" onClick={() => openDialog("columns")}>Columns</button>
          <button type="button" onClick={() => openDialog("views")}>Saved views</button>
          <button type="button" onClick={() => void exportRows()} disabled={exporting || !readable || !total}>
            {exporting ? "Exporting…" : selected.size ? `Export selected (${selected.size})` : "Export CSV"}
          </button>
        </div>
      </div>
      {selected.size > 0 && <div className={styles.selection}><strong>{selected.size} selected</strong>
        <button type="button" className={styles.textButton} onClick={() => setSelected(new Set())}>Clear selection</button></div>}
      {exportError && <p className={styles.feedback} role="alert">{exportError}</p>}
      {busy && <p className={styles.feedback} role="status">Loading catalogue…</p>}
      {error && <div className={styles.feedback} role="alert"><p>{error}</p><button type="button" onClick={refresh}>Retry</button></div>}
      {readable && (rows.length ? <div className={styles.scroll} role="region" aria-label="Scrollable records" tabIndex={0}>
        <table><thead><tr>
          <th scope="col"><input ref={selectPage} type="checkbox" aria-label="Select visible page" checked={allSelected}
            onChange={event => toggleRows(rows, event.target.checked)} /></th>
          {visibleColumns.map(({ key, label }) => {
            if (key === "action") return <th key={key} scope="col">{label}</th>;
            const descending = sort === `${key}-desc`;
            const current = sort === key || descending;
            return <th key={key} scope="col" aria-sort={current ? descending ? "descending" : "ascending" : undefined}>
              <button type="button" aria-label={`Sort by ${label}`} className={styles.sort}
                onClick={() => updateView({ ...view, sort: sort === key ? `${key}-desc` : key })}>
                {label}<span aria-hidden="true">{current ? descending ? "↓" : "↑" : "↕"}</span>
              </button>
            </th>;
          })}
        </tr></thead><tbody>{rows.map(row => <tr key={row.productId} data-selected={selected.has(row.productId)}>
          <td><input type="checkbox" aria-label={`Select ${row.title} ${row.styleCode}`} checked={selected.has(row.productId)}
            onChange={event => toggleRows([row], event.target.checked)} /></td>
          {visibleColumns.map(({ key }) => key === "name"
            ? <th key={key} scope="row">{cell(row, key)}</th>
            : <td key={key}>{cell(row, key)}</td>)}
        </tr>)}</tbody></table>
      </div> : <div className={styles.feedback}><strong>No matching records</strong><p>Clear the filters or try a different search.</p>
        {filtered && <button type="button" onClick={() => updateView({ ...view, search: "", status: "", brandId: "", sort: "newest" })}>Reset filters</button>}
      </div>)}
      {readable && <footer className={styles.pager}>
        <span>{total ? page * size + 1 : 0}–{Math.min(total, (page + 1) * size)} of {total}</span>
        <div><button type="button" disabled={page === 0} onClick={() => movePage(page - 1)}>Previous</button>
          <span>{page + 1} / {pages}</span><button type="button" disabled={page >= pages - 1} onClick={() => movePage(page + 1)}>Next</button></div>
      </footer>}
    </section>
    <dialog ref={modal} className={styles.dialog} aria-labelledby="catalogue-dialog-title">
      <header><h2 id="catalogue-dialog-title">{dialogTitle}</h2><button type="button" onClick={() => modal.current?.close()}>Close</button></header>
      {edit === "columns" && <form onSubmit={event => {
        event.preventDefault();
        if (!columnDraft.length) { setDialogError("Keep at least one column visible."); return; }
        updateView({ ...view, columns: columnDraft });
        modal.current?.close();
      }}>
        <div className={styles.checks}>{columns.map(({ key, label }) => <label key={key}>
          <input type="checkbox" checked={columnDraft.includes(key)} onChange={event => {
            setColumnDraft(event.target.checked ? [...columnDraft, key] : columnDraft.filter(column => column !== key));
          }} />{label}
        </label>)}</div>
        <footer><button className={styles.primary} type="submit">Apply</button></footer>
      </form>}
      {edit === "views" && <>
        <p>Save filters, sorting and visible columns for this workspace during this session.</p>
        {views.length === 0 && <p className={styles.feedback}>No saved views yet</p>}
        {views.map(entry => <div className={styles.savedView} key={entry.name}><strong>{entry.name}</strong>
          <button type="button" onClick={() => { updateView(entry.view); modal.current?.close(); }}>Apply<span className={styles.srOnly}> {entry.name}</span></button>
          <button type="button" className={styles.textButton} onClick={() => storeViews(views.filter(item => item !== entry))}>Remove<span className={styles.srOnly}> {entry.name}</span></button>
        </div>)}
        <form onSubmit={event => {
          event.preventDefault();
          const name = viewName.trim();
          if (!name) { setDialogError("Enter a view name."); return; }
          if (views.some(entry => entry.name.toLowerCase() === name.toLowerCase())) { setDialogError("A view with this name already exists."); return; }
          if (views.length >= 20) { setDialogError("Remove an existing view before adding another."); return; }
          storeViews([...views, { name, view }]);
          setViewName("");
          setDialogError("");
        }}>
          <label>View name<input type="text" value={viewName} onChange={event => setViewName(event.target.value)} required maxLength={60} /></label>
          <footer><button className={styles.primary} type="submit">Save current view</button></footer>
        </form>
      </>}
      {typeof edit === "object" && <dl className={styles.productDetails}>
        <div><dt>Style</dt><dd>{edit.styleCode}</dd></div>
        <div><dt>Brand</dt><dd>{edit.brandName}</dd></div>
        <div><dt>Category</dt><dd>{edit.categoryLabel}</dd></div>
        <div><dt>Status</dt><dd>{statuses[edit.publicationState]}</dd></div>
        <div><dt>SKUs</dt><dd>{edit.skuCount}</dd></div>
        <div><dt>Available</dt><dd>{edit.available ?? "Unavailable"}</dd></div>
      </dl>}
      {dialogError && <p role="alert">{dialogError}</p>}
    </dialog>
  </main>;
}
