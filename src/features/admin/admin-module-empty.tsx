import Link from "next/link";
import styles from "./admin-module-empty.module.css";

type AdminModuleKind = "bank" | "staff" | "exceptions" | "privacy" | "audit";

const modules: Record<AdminModuleKind, { id: string; title: string; description: string }> = {
  bank: { id: "AD-05", title: "Bank verification", description: "Review payout account verification for brand applications." },
  staff: { id: "AD-06", title: "Staff and access", description: "Manage staff access using the permissions assigned to your account." },
  exceptions: { id: "AD-09", title: "Inventory exceptions", description: "Review inventory records and reconciliation work." },
  privacy: { id: "AD-19", title: "Privacy requests", description: "Review customer privacy requests." },
  audit: { id: "AD-20", title: "Audit log", description: "Review recorded operations activity." },
};

export function AdminModuleEmptyScreen({ kind }: { kind: AdminModuleKind }) {
  const item = modules[kind];
  return <main className={styles.page} data-screen-id={item.id} aria-labelledby="admin-module-title">
    <header className={styles.header}>
      <div><h1 id="admin-module-title">{item.title}</h1><p>{item.description}</p></div>
      <Link className={styles.secondaryAction} href="/operations">Operations home</Link>
    </header>
    <section className={styles.moduleCard} aria-labelledby="operations-guidance-title">
      <h2 id="operations-guidance-title">Continue in Operations</h2>
      <p>Open Operations home to review the queues available to your account.</p>
      <Link className={styles.secondaryAction} href="/operations">Go to Operations home</Link>
    </section>
  </main>;
}
