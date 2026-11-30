"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { AuthApiError, getCurrentSession } from "@/features/identity/auth-api";
import { W2ApiError, w2Request } from "@/features/seller/w2-catalog";
import styles from "./seller-application-screen.module.css";

type Application = { brandId: string; brandName: string; legalName: string; brandState: string; membershipState?: string };
type FormState = { legalName: string; brandName: string };
const empty: FormState = { legalName: "", brandName: "" };
const applicationPath = "/brands/join/application";
const signInHref = `/sign-in?next=${encodeURIComponent(applicationPath)}`;
const registerHref = `/register?next=${encodeURIComponent(applicationPath)}`;

type SessionState = "checking" | "ready" | "signed-out" | "error";

export function SellerApplicationScreen() {
  const [sessionState, setSessionState] = useState<SessionState>("checking");
  const [form, setForm] = useState<FormState>(empty);
  const [saved, setSaved] = useState<Application | null>(null);
  const [prior, setPrior] = useState<Application[]>([]);
  const [priorLoading, setPriorLoading] = useState(false);
  const [priorError, setPriorError] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const checkSession = useCallback(async () => {
    setSessionState("checking");
    try {
      await getCurrentSession();
      setSessionState("ready");
    } catch (cause) {
      setSessionState(cause instanceof AuthApiError && cause.status === 401 ? "signed-out" : "error");
    }
  }, []);

  const loadApplications = useCallback(async () => {
    setPriorLoading(true);
    setPriorError("");
    try {
      const result = await w2Request<{ items: Application[] }>(["brand-applications", "mine"]);
      setPrior(result.items ?? []);
    } catch (cause) {
      if (cause instanceof W2ApiError && cause.status === 401) {
        setSessionState("signed-out");
        return;
      }
      setPriorError("Your applications could not be loaded. Try again.");
    } finally {
      setPriorLoading(false);
    }
  }, []);

  useEffect(() => { void checkSession(); }, [checkSession]);
  useEffect(() => { if (sessionState === "ready") void loadApplications(); }, [sessionState, loadApplications]);

  const canSubmit = [form.legalName, form.brandName].every((value) => value.trim().length >= 3 && value.trim().length <= 100);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || !canSubmit) return;
    setSending(true);
    setError("");
    try {
      const session = await getCurrentSession();
      const result = await w2Request<Application>(["brand-applications"], {
        method: "POST",
        csrfToken: session.csrfToken,
        idempotencyKey: crypto.randomUUID(),
        body: { legalName: form.legalName.trim(), brandName: form.brandName.trim() },
      });
      setSaved(result);
      setForm(empty);
      setPrior((items) => [result, ...items.filter((item) => item.brandId !== result.brandId)]);
    } catch (cause) {
      if (cause instanceof AuthApiError && cause.status === 401) setError("Your sign-in expired. Sign in again to continue.");
      else if (cause instanceof W2ApiError && cause.status === 401) setError("Your sign-in expired. Sign in again to continue.");
      else if (cause instanceof W2ApiError && cause.code === "BRAND_APPLICATION_NAME_TAKEN") setError("A brand with this name already exists. Check the name and try again.");
      else if (cause instanceof W2ApiError && cause.code === "BRAND_APPLICATION_LIMIT") setError("You already have three applications awaiting review. Review your submitted applications.");
      else if (cause instanceof W2ApiError && cause.status === 403) setError("Your session could not authorize this request. Refresh and try again.");
      else if (cause instanceof W2ApiError && cause.status >= 500) setError("The application service is temporarily unavailable. Try again shortly.");
      else if (cause instanceof W2ApiError) setError(cause.message);
      else setError("Your application could not be submitted. Try again.");
    } finally {
      setSending(false);
    }
  }

  function update(field: keyof FormState, value: string) {
    setSaved(null);
    setError("");
    setForm((state) => ({ ...state, [field]: value }));
  }

  return <main className={styles.page} data-screen-id="SE-02" aria-labelledby="application-title">
    <header className={styles.topbar}>
      <Link href="/" className={styles.wordmark}>RENIVET</Link>
      <nav aria-label="Brand workspace"><Link href="/brands">Your brands</Link><span aria-hidden="true">/</span><span>Application</span></nav>
      <span className={styles.preview}>Brand application</span>
    </header>
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <span className={styles.brandMark} aria-hidden="true">R</span>
        <p className={styles.kicker}>BRAND WORKSPACE</p>
        <strong>New application</strong>
        <Link href="/brands">Your brands</Link>
      </aside>
      <div className={styles.mainContent}>
        <div className={styles.breadcrumb}><Link href="/brands">Your brands</Link><span aria-hidden="true">/</span><span>Application</span></div>
        <header className={styles.heading}>
          <p className={styles.kicker}>SELLER APPLICATION</p>
          <h1 id="application-title">Apply to sell on Renivet</h1>
          <p>Start with your business and brand names. Renivet will review your application and show its status here.</p>
        </header>

        {sessionState === "checking" && <section className={styles.panel} role="status"><h2>Checking your account</h2><p>One moment while we securely check your sign-in.</p></section>}
        {sessionState === "signed-out" && <section className={styles.panel} aria-labelledby="account-required-title">
          <div className={styles.panelHeading}><div><p className={styles.kicker}>YOUR APPLICATION</p><h2 id="account-required-title">Create an account or sign in</h2></div></div>
          <p className={styles.panelIntro}>Sign in or create a Renivet account to submit and revisit your application.</p>
          <div className={styles.actions}>
            <Link className={styles.secondary} href={signInHref}>Sign in</Link>
            <Link className={styles.primary} href={registerHref}>Create an account</Link>
          </div>
        </section>}
        {sessionState === "error" && <section className={styles.panel} aria-labelledby="account-check-title">
          <div className={styles.panelHeading}><div><p className={styles.kicker}>YOUR APPLICATION</p><h2 id="account-check-title">We could not check your account</h2></div></div>
          <p className={styles.panelIntro}>Try again to continue with your application.</p>
          <div className={styles.actions}><button className={styles.primary} type="button" onClick={() => void checkSession()}>Try again</button></div>
        </section>}

        {sessionState === "ready" && <>
          <form onSubmit={(event) => void submit(event)} noValidate>
            <section className={styles.panel} aria-labelledby="application-details-title">
              <div className={styles.panelHeading}><div><p className={styles.kicker}>APPLICATION DETAILS</p><h2 id="application-details-title">Your business and brand</h2></div></div>
              <div className={styles.fields}>
                <label className={styles.field} htmlFor="application-legal-name">Legal business name
                  <small>Enter the name registered to your business.</small>
                  <input id="application-legal-name" name="legalName" value={form.legalName} minLength={3} maxLength={100} required autoComplete="organization" onChange={(event) => update("legalName", event.currentTarget.value)} />
                </label>
                <label className={styles.field} htmlFor="application-brand-name">Brand name
                  <small>This is the name customers will see.</small>
                  <input id="application-brand-name" name="brandName" value={form.brandName} minLength={3} maxLength={100} required autoComplete="off" onChange={(event) => update("brandName", event.currentTarget.value)} />
                </label>
              </div>
              {error && <p className={styles.notice} role="alert">{error}{error === "Your sign-in expired. Sign in again to continue." && <> <Link href={signInHref}>Sign in to continue</Link></>}</p>}
              {saved && <p className={styles.notice} role="status"><strong>{saved.brandName}</strong> has been submitted. Status: {saved.brandState}.</p>}
              <div className={styles.actions}>
                <Link className={styles.secondary} href="/brands/join">Back</Link>
                <button className={styles.primary} type="submit" disabled={sending || !canSubmit}>{sending ? "Submitting..." : "Submit application"}</button>
              </div>
            </section>
          </form>

          <section className={styles.panel} aria-label="Your submitted brand applications">
            <div className={styles.panelHeading}><div><p className={styles.kicker}>APPLICATION HISTORY</p><h2>Your applications</h2></div>
              <button className={styles.secondary} type="button" onClick={() => void loadApplications()} disabled={priorLoading}>{priorLoading ? "Loading..." : "Refresh"}</button>
            </div>
            {priorError && <p className={styles.notice} role="alert">{priorError}</p>}
            {priorLoading && <p className={styles.panelIntro} role="status">Loading your applications...</p>}
            {!priorLoading && !priorError && prior.length === 0 && <p className={styles.panelIntro}>Your submitted applications will appear here.</p>}
            {!priorLoading && prior.map((item) => <article className={styles.documentRow} key={item.brandId}><span><strong>{item.brandName}</strong><small>{item.legalName} / {item.brandState}</small></span></article>)}
          </section>
          <p className={styles.privacyNote}>Only your business name and brand name are submitted with this initial application. Other details are not requested on this form.</p>
        </>}
      </div>
    </div>
  </main>;
}
