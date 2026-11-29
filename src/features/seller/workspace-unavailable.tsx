import Link from "next/link";
import styles from "./product-workspace.module.css";

export function WorkspaceUnavailable({ section }: { section: string }) {
  return <main className={styles.page} aria-labelledby="workspace-unavailable-title">
    <header className={styles.header}>
      <div>
        <p className={styles.kicker}>RENIVET BRAND WORKSPACE</p>
        <h1 id="workspace-unavailable-title">Your brand workspace</h1>
        <p className={styles.subtitle}>The {section} workspace is not available right now. Return to your account and try again later.</p>
      </div>
    </header>
    <section className={styles.formPanel} aria-labelledby="workspace-status-title">
      <div className={styles.formHeading}>
        <div>
          <p className={styles.kicker}>WORKSPACE STATUS</p>
          <h2 id="workspace-status-title">Your account is safe</h2>
          <p>No brand information was loaded on this visit.</p>
        </div>
      </div>
      <div className={styles.formActions}>
        <p>Your account and brand access remain protected.</p>
        <Link className={styles.secondaryButton} href="/account">Return to account</Link>
      </div>
    </section>
  </main>;
}
