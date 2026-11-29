"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AuthApiError, getCurrentSession, logoutCurrentSession, type CurrentSession } from "@/features/identity/auth-api";
import { buildWorkspaceNavigation, type WorkspaceGroup, type WorkspaceNavigationItem } from "./workspace-navigation";
import { isPublicSellerApplicationRoute } from "./workspace-access-policy";
import styles from "./workspace-shell.module.css";

const groupLabels: Partial<Record<WorkspaceGroup, string>> = {
  catalogue: "Catalogue",
  operations: "Operations",
  brand: "Brand",
  queues: "Review queues",
  platform: "Platform",
};

function Icon({ label }: { label: string }) {
  const paths: Record<string, string> = {
    Overview: "M3 10.8 12 3l9 7.8v9.7a.5.5 0 0 1-.5.5h-6v-6h-5v6h-6a.5.5 0 0 1-.5-.5z",
    Products: "M12 3 21 7.5v9L12 21l-9-4.5v-9z M3.5 7.8 12 12l8.5-4.2 M12 12v9",
    Inventory: "m12 3 9 4.5-9 4.5-9-4.5z M3 12l9 4.5 9-4.5 M3 16.5 12 21l9-4.5",
    Imports: "M12 3v12m-4-4 4 4 4-4 M4 18v3h16v-3",
    "Brand applications": "M4 21h16M6 21V8l6-5 6 5v13M9 12h.01M15 12h.01M9 16h.01M15 16h.01",
    "Product quality": "M12 3 20 6v5c0 5-3.3 8-8 10-4.7-2-8-5-8-10V6z M8 12l2.5 2.5L16 9",
  };
  return <svg className={styles.icon} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[label] ?? "M4 5h16M4 12h16M4 19h16"} /></svg>;
}

function NavigationLink({ item }: { item: WorkspaceNavigationItem }) {
  return <Link href={item.href} className={`${styles.navLink} ${item.active ? styles.active : ""}`} aria-current={item.active ? "page" : undefined}>
    <Icon label={item.label} /><span className={styles.navLabel}>{item.label}</span>
  </Link>;
}

export function WorkspaceShell({ role, children }: { role: "seller" | "admin"; children: ReactNode }) {
  const pathname = usePathname() || "/";
  const publicApplicationRoute = isPublicSellerApplicationRoute(role, pathname);
  const publicAdminSignInRoute = role === "admin" && pathname === "/operations/sign-in";
  const router = useRouter();
  const [session, setSession] = useState<CurrentSession | null>(null);
  const [sessionState, setSessionState] = useState<"checking" | "active" | "expired" | "unavailable">("checking");
  const [sessionRetry, setSessionRetry] = useState(0);
  const [signOutBusy, setSignOutBusy] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const items = buildWorkspaceNavigation(role, pathname);
  const currentItem = items.find((item) => item.active);
  const brandId = role === "seller" ? pathname.match(/^\/brands\/([^/]+)/)?.[1]?.toLowerCase() : undefined;
  const brandName = session?.destination.kind === "brands"
    ? session.destination.brands.find(({ id }) => id.toLowerCase() === brandId)?.name
    : undefined;

  useEffect(() => {
    // A new seller must be able to view the application before registering.
    // Saving still requires backend-authenticated, CSRF-protected requests.
    if (publicApplicationRoute) return;
    let live = true;
    setSessionState("checking");
    getCurrentSession().then((value) => {
      if (!live) return;
      setSession(value);
      setSessionState("active");
      if (role === "admin" && value.destination.kind !== "operations") {
        router.replace("/account");
      } else if (role === "seller" && value.destination.kind !== "brands" && value.destination.kind !== "operations") {
        router.replace("/account");
      }
    }).catch((error: unknown) => {
      if (!live) return;
      setSession(null);
      setSessionState(error instanceof AuthApiError && error.status === 401 ? "expired" : "unavailable");
    });
    return () => { live = false; };
  }, [role, router, pathname, publicApplicationRoute, sessionRetry]);

  async function signOut() {
    if (!session || signOutBusy) return;
    setSignOutBusy(true);
    setSignOutError("");
    try {
      await logoutCurrentSession(session.csrfToken);
      setSession(null);
      setSessionState("expired");
      router.replace("/sign-in");
      router.refresh();
    } catch {
      setSignOutError("Sign out could not be confirmed. Please try again.");
    } finally { setSignOutBusy(false); }
  }

  const signedInName = session?.profile?.displayName?.trim() || session?.profile?.email || "Your account";

  const home = items.find((item) => item.group === "home");
  const workspaceName = role === "seller" ? brandName || "Brand workspace" : "Administration";
  const currentLabel = currentItem?.label ?? (role === "seller" ? "Brand workspace" : "Operations");
  const grouped = (Object.keys(groupLabels) as WorkspaceGroup[]).map((group) => ({
    group,
    label: groupLabels[group]!,
    items: items.filter((item) => item.group === group),
  })).filter((section) => section.items.length > 0);

  // Do not render a privileged seller workspace or its session gate on the
  // public seller acquisition funnel. Exact path matching is intentional.
  if (publicApplicationRoute || publicAdminSignInRoute) return <>{children}</>;

  return <div className={styles.frame} data-role={role}>
    <aside className={styles.sidebar} aria-label={`${role === "seller" ? "Brand" : "Operations"} navigation`}>
      <Link className={styles.brand} href={home?.href ?? "/"}>
        <span className={styles.wordmark}>renivet<span className={styles.wordmarkDot}>.</span></span>
        <span className={styles.brandDescriptor}>{role === "seller" ? [brandName, "Brand workspace"].filter(Boolean).join(" · ") : "Marketplace administration"}</span>
      </Link>
      <nav className={styles.nav}>
        {home && <section className={styles.navSection} aria-label="Workspace"><h2>Workspace</h2><NavigationLink item={home} /></section>}
        {grouped.map((section) => <section className={styles.navSection} key={section.group} aria-label={section.label}>
          <h2>{section.label}</h2>
          {section.items.map((item) => <NavigationLink key={item.href} item={item} />)}
        </section>)}
      </nav>
      <div className={styles.accountControls}>
        {sessionState === "active" ? <>
          <div className={styles.accountIdentity}><span className={styles.avatar} aria-hidden="true">{signedInName.charAt(0).toUpperCase()}</span><span><strong>{signedInName}</strong><small>{session?.profile?.email || "Signed in"}</small></span></div>
          <Link className={styles.accountLink} href="/account">Account &amp; security</Link>
          <button className={styles.signOut} type="button" disabled={signOutBusy} onClick={() => void signOut()}>{signOutBusy ? "Signing out…" : "Sign out"}</button>
          {signOutError && <p role="alert" className={styles.sessionError}>{signOutError}</p>}
        </> : <Link className={styles.accountLink} href={"/sign-in?next=" + encodeURIComponent(pathname)}>Sign in to manage account</Link>}
      </div>
    </aside>
    <div className={styles.content}>
      <header className={styles.desktopHeader} aria-label="Current workspace">
        <span>{workspaceName} / {currentLabel}</span>
        <Link href="/account">Account</Link>
      </header>
      {items.length > 0 && <nav className={styles.mobileNav} aria-label="Workspace navigation">
        <select aria-label="Go to workspace section" value={currentItem?.href ?? ""} onChange={(event) => {
          const item = items.find(({ href }) => href === event.currentTarget.value);
          if (item) router.push(item.href);
        }}>
          {!currentItem && <option value="" disabled>{currentLabel}</option>}
          {items.map(({ href, label }) => <option key={href} value={href}>{label}</option>)}
        </select>
      </nav>}
      <div className={styles.page}>{pathname === "/operations/sign-in" ? children : sessionState === "expired"
        ? <section data-session-gate="expired" className={styles.sessionNotice} role="alert"><h2>Sign in to continue</h2><p>Your session is no longer active. Your work is protected until you sign in again.</p><Link href={"/sign-in?next=" + encodeURIComponent(pathname)}>Sign in</Link></section>
        : sessionState === "checking" ? <p role="status" className={styles.sessionNotice}>Checking your signed-in session…</p>
        : sessionState === "unavailable" ? <section data-session-gate="unavailable" className={styles.sessionNotice} role="alert"><h2>We could not verify your account</h2><p>Your workspace stays protected until we can confirm your sign-in.</p><div className={styles.sessionActions}><button className={styles.sessionRetry} type="button" onClick={() => setSessionRetry(value => value + 1)}>Try again</button><Link href={"/sign-in?next=" + encodeURIComponent(pathname)}>Sign in</Link></div></section>
        : children}</div>
    </div>
  </div>;
}
