import Link from "next/link";
import styles from "./seller-onboarding-prototype.module.css";

/** SE-18 secure information screen. It never reads or fabricates bank details. */
export function PayoutAccountScreen({ brandId }: { brandId: string }) {
  const brandPath = `/brands/${encodeURIComponent(brandId)}`;
  return <main className={styles.page} data-screen-id="SE-18" aria-labelledby="payout-title">
    <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href={`${brandPath}/workspace`}>Workspace</Link><span aria-hidden="true">/</span><span>Payout account</span></nav>
    <header className={styles.heading}>
      <div><h1 id="payout-title">Payout account</h1><p>Where Renivet sends your earnings.</p></div>
    </header>
    <div className={styles.payoutGrid}>
      <section className={styles.card} aria-labelledby="account-title">
        <div className={styles.cardHeader}><h2 id="account-title">Your payout details</h2><span className={styles.pendingBadge}>Private</span></div>
        <p className={styles.warning} role="status"><strong>Your payout information is private</strong>
          This page does not display or accept bank details. For help, contact Renivet support through your usual account channel.</p>
      </section>
      <aside className={styles.card} aria-labelledby="payout-help">
        <h2 id="payout-help">How payouts work</h2>
        <ul className={styles.guidanceList}>
          <li>Share payout details only through a secure, authorized channel.</li>
          <li>Bank account details are not shared with shoppers.</li>
        </ul>
        <Link href={`${brandPath}/workspace`} className={styles.inlineLink}>Return to workspace</Link>
      </aside>
    </div>
  </main>;
}
