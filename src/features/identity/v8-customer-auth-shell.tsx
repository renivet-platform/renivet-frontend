import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./auth.module.css";

interface Props {
  screenId: string;
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}

/** V8 Phase 9.2 customer authentication frame. All identity state/actions stay in the existing API forms. */
export function V8CustomerAuthShell({ screenId, eyebrow, title, description, children }: Props) {
  const verification = screenId === "CU-09B" && title === "Enter your code";
  return <div className={styles.v8AuthPage} data-screen-id={screenId}>
    <header className={styles.v8AuthHeader}>
      <Link href="/" className={styles.v8AuthWordmark} aria-label="Renivet home">RENIVET</Link>
      <Link href="/" className={styles.v8AuthBack}>Back to shopping</Link>
    </header>
    <main className={`${styles.v8AuthContent} ${verification ? styles.v8AuthContentNarrow : ""}`}>
      <div className={styles.v8AuthLayout}>
        {!verification && <aside className={styles.v8AuthVisual} aria-label="Renivet independent brands">
          <div><p>Thoughtful choices, made to last</p><h2>Good things, made slowly.</h2><span>Independent Indian brands, reviewed before they sell.</span></div>
        </aside>}
        <section className={styles.v8AuthMain} aria-labelledby="auth-title">
          <p className={styles.v8AuthEyebrow}>{eyebrow}</p>
          <h1 id="auth-title">{title}</h1>
          <p className={styles.v8AuthIntro}>{description}</p>
          <div className={styles.v8AuthCard}>{children}</div>
          {!verification && title !== "Sign in to apply" && <p className={styles.v8AuthExtra}>Selling on Renivet? <Link href="/brands/join">Apply as a brand</Link></p>}
        </section>
      </div>
    </main>
    <footer className={styles.v8AuthFooter}><Link href="/legal/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/legal/help">Help</Link><span>Renivet · independent Indian brands</span></footer>
  </div>;
}
