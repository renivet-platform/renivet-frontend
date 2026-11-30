import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./privacy-prototype.module.css";

/**
 * REN2-117 CU-21A / CU-21B.
 * The 17-Nov handoff includes fictional consent dates and request records.
 * Real consent, preferences and data request contracts do not yet exist in
 * renivet.openapi.json. This component intentionally makes no API call and
 * never claims that a preference/request has been persisted or submitted.
 */
function PrivacyLayout({ screenId, active, title, lead, children }: {
  screenId: "CU-21A" | "CU-21B";
  active: "preferences" | "requests";
  title: string;
  lead: string;
  children: ReactNode;
}) {
  return <div className={styles.page} data-screen-id={screenId}>
    <header className={styles.topbar}>
      <Link href="/" className={styles.brand} aria-label="Renivet home">RENIVET</Link>
      <nav aria-label="Store navigation" className={styles.topLinks}>
        <Link href="/">New in</Link>
        <Link href="/shop/brands">Brands</Link>
        <Link href="/account">Account</Link>
      </nav>
    </header>
    <main className={styles.layout}>
      <aside className={styles.sidebar}>
        <nav aria-label="Account sections">
          <Link href="/account">Account &amp; security</Link>
          <Link href="/privacy" aria-current={active === "preferences" ? "page" : undefined}>Privacy &amp; communication</Link>
          <Link href="/privacy/requests" aria-current={active === "requests" ? "page" : undefined}>Data requests</Link>
        </nav>
      </aside>
      <section className={styles.content} aria-labelledby="privacy-screen-title">
        <h1 id="privacy-screen-title">{title}</h1>
        <p className={styles.lead}>{lead}</p>
        {children}
      </section>
    </main>
    <footer className={styles.footer}>
      <nav aria-label="Legal links"><Link href="/legal/terms">Terms of use</Link><Link href="/legal/privacy">Privacy notice</Link><Link href="/account">Account &amp; security</Link></nav>
      <p>Renivet · independent Indian brands, reviewed before they sell</p>
    </footer>
  </div>;
}


export function PrivacyPreferencesScreen() {
  return <PrivacyLayout screenId="CU-21A" active="preferences" title="Privacy & communication"
    lead="Find information about privacy and communications in the Renivet privacy notice.">
    <section className={styles.card} aria-labelledby="notice-title">
      <h2 id="notice-title">Privacy notice</h2>
      <p>Read the privacy notice for information about personal data and communications.</p>
      <Link href="/legal/privacy">Read the privacy notice</Link>
    </section>
    <section className={styles.infoCard} aria-labelledby="account-title">
      <h2 id="account-title">Your account</h2>
      <p>Go to account and security to manage your Renivet account.</p>
      <p role="status">Privacy preferences are not connected in this environment, so no changes are submitted.</p>
      <Link href="/account">Open account and security</Link>
    </section>
  </PrivacyLayout>;
}

export function PrivacyRequestsScreen() {
  return <PrivacyLayout screenId="CU-21B" active="requests" title="Data requests"
    lead="Read the privacy notice for information about personal data requests.">
    <section className={styles.card} aria-labelledby="requests-title">
      <h2 id="requests-title">Privacy information</h2>
      <p>Read the privacy notice for information about Renivet and personal data.</p>
      <Link href="/legal/privacy">Read the privacy notice</Link>
    </section>
    <section className={styles.infoCard} aria-labelledby="account-title">
      <h2 id="account-title">Your account</h2>
      <p>Return to your account to continue shopping and manage account security.</p>
      <p role="status">Data requests are not connected in this environment, so no request is submitted.</p>
      <Link href="/account">Open account and security</Link>
    </section>
  </PrivacyLayout>;
}
