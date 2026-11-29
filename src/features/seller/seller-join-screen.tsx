import Link from "next/link";
import { appendReturnTarget } from "@/features/identity/auth-routing";
import styles from "./seller-join-screen.module.css";

const applicationPath = "/brands/join/application";
const registerHref = appendReturnTarget("/register", applicationPath);
const signInHref = appendReturnTarget("/sign-in", applicationPath);

const steps = [
  { title: "Tell us about your business", detail: "Start with your registered business name and brand details." },
  { title: "Prepare supporting documents", detail: "Have your business registration and proof of brand ownership or authorization ready." },
  { title: "Review and approval", detail: "Track your application and open your seller workspace after approval." },
];

export function SellerJoinScreen() {
  return <div className={styles.page} data-screen-id="SE-01">
    <header className={styles.header}>
      <Link href="/" className={styles.wordmark} aria-label="Renivet home">renivet.</Link>
      <span>Brand partnerships</span>
      <Link href="/" className={styles.back}>Back to shop</Link>
    </header>
    <main className={styles.content}>
      <section className={styles.hero} aria-labelledby="partner-heading">
        <div className={styles.heroCopy}>
          <p className={styles.label}>Renivet brand partnerships</p>
          <h1 id="partner-heading">Apply as a brand</h1>
          <p className={styles.lead}>Bring your collections to a marketplace for thoughtfully made fashion.</p>
          <p>Tell us about your business. Our team reviews your application before you can begin selling.</p>
          <div className={styles.actions}>
            <Link className={styles.primary} href={registerHref}>Create an account</Link>
            <Link className={styles.secondary} href={signInHref}>Sign in to apply</Link>
          </div>
        </div>
        <div className={styles.photo} role="img" aria-label="Renivet editorial fashion campaign" />
      </section>
      <section className={styles.steps} aria-labelledby="partner-steps">
        <h2 id="partner-steps">From application to your first collection</h2>
        <ol>
          {steps.map(({ title, detail }, index) => <li key={title}>
            <strong><span aria-hidden="true">{String(index + 1).padStart(2, "0")} — </span>{title}</strong>
            <p>{detail}</p>
          </li>)}
        </ol>
      </section>
      <div className={styles.panels}>
        <section className={styles.panel}>
          <h2>Ready to apply?</h2>
          <p>Start a new application or open one you have already started.</p>
          <Link className={styles.primary} href={applicationPath}>Start or track an application</Link>
        </section>
        <section className={styles.panel}>
          <h2>Prepare your documents</h2>
          <p>Have your business registration, applicable tax registration, and proof of ownership or authorization ready.</p>
          <p>Bank verification is separate from brand approval.</p>
        </section>
      </div>
    </main>
    <footer className={styles.footer}>
      <strong>renivet.</strong>
      <p>Independent brands, thoughtfully made.</p>
      <nav aria-label="Partnership information">
        <Link href="/legal/terms">Terms of use</Link>
        <Link href="/legal/privacy">Privacy notice</Link>
      </nav>
    </footer>
  </div>;
}
