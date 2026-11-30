"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentSession, logoutCurrentSession, type CurrentSession } from "@/features/identity/auth-api";
import Link from "next/link";
import styles from "./storefront-home.module.css";
import { w2Request } from "@/features/seller/w2-catalog";
import { setGuestConsent } from "./recent-history";

const craftNotes = ["Ajrakh", "Dabu", "Handloom", "Shibori", "Block print"];
type Campaign = { id: string; title: string; description: string; imageUrl: string };
type Policy = { policyKey: string; version: number; title: string; body: string; validFrom: string; validTo?: string | null };
type Product = { id: string; title: string; brandName?: string; categoryId?: string; price?: { amountPaise: string; currency: string } | null; media?: Array<{ url: string; alt?: string | null }> };

export function StorefrontHome() {
  const router=useRouter();
  const [session,setSession]=useState<CurrentSession|null>(null);
  const [signOutBusy,setSignOutBusy]=useState(false);
  const [accountError,setAccountError]=useState("");
  const [campaigns,setCampaigns]=useState<Campaign[]>([]);
  const [campaignError,setCampaignError]=useState("");
  const [policies,setPolicies]=useState<Policy[]>([]); const [related,setRelated]=useState<Product[]>([]); const [recent,setRecent]=useState<{products:Product[];searches:Array<{query:string}>;consent:string}>({products:[],searches:[],consent:"UNKNOWN"}); const [privacyMessage,setPrivacyMessage]=useState("");
  const [guestConsent,setGuestConsentState]=useState(false);
  useEffect(()=>{
    let live=true;
    getCurrentSession().then(value=>{if(live)setSession(value);}).catch(()=>{if(live)setSession(null);});
    return ()=>{live=false;};
  },[]);
  useEffect(()=>{try{setGuestConsentState(window.localStorage.getItem("renivet:guest-personalization-consent")==="granted");}catch{setGuestConsentState(false);}},[]);
  useEffect(()=>{ let live=true; w2Request<{campaigns:Campaign[];relatedProducts?:Product[];recent?:typeof recent}>(["storefront","home"]).then(value=>{if(live){setCampaigns(value.campaigns??[]);setRelated(value.relatedProducts??[]);if(value.recent)setRecent(value.recent);}}).catch(()=>{if(live)setCampaignError("Campaign stories are temporarily unavailable.");}); w2Request<{policies:Policy[]}>(["storefront","policies"]).then(value=>{if(live)setPolicies(value.policies??[]);}).catch(()=>{if(live)setPolicies([]);}); return ()=>{live=false;}; },[]);
  async function toggleConsent(){try{const current=await getCurrentSession();const granted=recent.consent!=="GRANTED";const value=await w2Request<{consent:string}>(["storefront","personalization","consent"],{method:"POST",csrfToken:current.csrfToken,idempotencyKey:crypto.randomUUID(),body:{granted,consentVersion:"REN2-147-v1"}});setRecent(previous=>({...previous,consent:value.consent,products:granted?previous.products:[],searches:granted?previous.searches:[]}));setPrivacyMessage(granted?"Recent items are now saved to your account.":"Recent items were deleted and collection is off.");}catch{setPrivacyMessage("We could not update that preference. Try again.");}}
  async function signOut(){
    if(!session||signOutBusy)return;
    setSignOutBusy(true);setAccountError("");
    try{
      await logoutCurrentSession(session.csrfToken);
      setSession(null);
      router.refresh();
    }catch{
      setAccountError("Could not confirm sign out. Try again.");
    }finally{setSignOutBusy(false);}
  }
  const accountLabel=session?.profile?.displayName?.trim()||session?.profile?.email||"Account";
  const workspacePath=session?.destination.kind==="operations"?"/operations":session?.destination.kind==="brands"?"/brands":"/account";
  return <div className={styles.page} data-screen-id="CU-01">
    <header className={styles.header}>
      <Link className={styles.wordmark} href="/" aria-label="Renivet home">RENIVET</Link>
      <nav className={styles.primaryNav} aria-label="Shop navigation"><Link className={styles.current} href="/">New in</Link><Link href="/shop/brands">Brands</Link><Link href="/shop/brands">The makers</Link></nav>
      <nav className={styles.accountNav} aria-label="Your account"><Link href="/shop/brands" aria-label="Search brands">Search</Link><Link href="/shop/saved">Saved</Link>{session ? <><Link href="/account" title={accountLabel}>{accountLabel}</Link><Link href={workspacePath}>Workspace</Link><button type="button" disabled={signOutBusy} onClick={()=>void signOut()}>{signOutBusy?"Signing out…":"Sign out"}</button></> : <Link href="/sign-in">Sign in</Link>}</nav>
    </header>
    {accountError&&<p role="alert" style={{margin:"10px auto",maxWidth:"1176px",color:"#9d3028"}}>{accountError}</p>}
    <main>
      {campaignError && <p role="status" style={{margin:"18px auto",maxWidth:"1176px",color:"#587089"}}>{campaignError}</p>}
      {campaigns.length > 0 && <section className={styles.arrivals} aria-labelledby="campaigns-title"><div className={styles.sectionHeading}><div><p className={styles.kicker}>FROM THE EDITOR</p><h2 id="campaigns-title">Stories worth bringing home</h2></div><span className={styles.contextBadge}>PUBLIC CAMPAIGNS</span></div><div className={styles.productGridContext}>{campaigns.map(campaign=><article className={styles.productTile} key={campaign.id}><img className={styles.productTileImage} src={campaign.imageUrl} alt="" /><strong>{campaign.title}</strong><small>{campaign.description}</small></article>)}</div></section>}
      {related.length > 0 && <section className={styles.arrivals} aria-labelledby="related-title"><div className={styles.sectionHeading}><div><p className={styles.kicker}>FROM THE CATALOGUE</p><h2 id="related-title">You may also like</h2><p>Published products from eligible brands.</p></div><span className={styles.contextBadge}>REAL CATALOGUE</span></div><div className={styles.productGridContext}>{related.map(product=><article className={styles.productTile} key={product.id}><span className={styles.productTileImage} data-pattern="1" aria-hidden="true" /><strong>{product.title}</strong><small>{product.brandName ?? "Renivet brand"}</small></article>)}</div></section>}
      {session && <section className={styles.trust} aria-labelledby="recent-title"><article><div><h3 id="recent-title">Your recent items</h3><p>{recent.consent === "GRANTED" && recent.products.length ? recent.products.map(product=>product.title).join(" · ") : "Choose whether Renivet can save your recent views and searches for 90 days."}</p>{privacyMessage&&<p role="status">{privacyMessage}</p>}<button type="button" onClick={()=>void toggleConsent()}>{recent.consent === "GRANTED" ? "Turn off and delete history" : "Allow recent history"}</button></div></article></section>}
      {!session && <section className={styles.trust} aria-labelledby="guest-recent-title"><article><div><h3 id="guest-recent-title">Recent browsing</h3><p>Guest history stays in this browser for up to 90 days and is never merged into an account without consent.</p><button type="button" onClick={()=>{setGuestConsent(!guestConsent);setGuestConsentState(value=>!value);}}>{guestConsent ? "Turn off guest history" : "Allow guest history"}</button></div></article></section>}
      <section className={styles.hero} aria-labelledby="storefront-title">
        <div className={styles.heroCopy}><p className={styles.kicker}>NEW THIS WEEK</p><h1 id="storefront-title">Made by hand, with the proof to show for it.</h1><p>Clothes from independent Indian brands. Every brand is reviewed before it sells here, and every claim tells you how it was checked.</p><div className={styles.actions}><Link className={styles.primary} href="/shop/brands">Meet the brands</Link><Link className={styles.secondary} href="/shop/saved">Your saved pieces</Link></div></div>
        <div className={styles.heroArt} aria-label="Renivet textile pattern illustration"><span>RENIVET · INDEPENDENT BRANDS</span></div>
      </section>
      <section className={styles.arrivals} aria-labelledby="arrivals-title">
        <div className={styles.sectionHeading}><div><p className={styles.kicker}>THE SHOP</p><h2 id="arrivals-title">New arrivals</h2><p>Browse published pieces from eligible brands.</p></div><span className={styles.contextBadge}>LIVE CATALOGUE</span></div>
        <div className={styles.searchRow}><label className={styles.searchBox}><span aria-hidden="true">⌕</span><span className={styles.visuallyHidden}>Search products and brands</span><input type="search" placeholder="Search kurtas, sarees, brands…" disabled /></label></div>
        <div className={styles.craftList} aria-label="Craft categories not yet available"><span>All crafts</span>{craftNotes.map((craft, index) => <span className={styles.craft} data-pattern={index} key={craft}>{craft}</span>)}</div>
        <div className={styles.emptyCatalog}><span className={styles.emptyGlyph} aria-hidden="true">R</span><div><h3>Product browsing is not connected yet</h3><p>No product listings or sample prices are displayed. The public catalogue will appear here when its API and release scope are approved.</p></div><Link href="/shop/brands">View the brand directory</Link></div>
        <div className={styles.productGridContext} aria-label="Product card layout preview (no public listings loaded)">
          {Array.from({length:8},(_,index)=><article className={styles.productTile} key={index}>
            <span className={styles.productTileImage} data-pattern={index%4} aria-hidden="true" />
            <span className={styles.productTileState}>W3 catalogue pending</span>
            <strong>Product details unavailable</strong>
            <small>Price, approved claims and availability will come from the public catalogue.</small>
          </article>)}
        </div>
      </section>
      <section className={styles.trust} aria-label="How Renivet reviews products"><article><span aria-hidden="true">◈</span><div><h3>Brands reviewed first</h3><p>Business and payout details are reviewed before a brand can sell.</p></div></article><article><span aria-hidden="true">✓</span><div><h3>Claims show their evidence</h3><p>Each checked claim explains what supports it and who reviewed it.</p></div></article><article><span aria-hidden="true">₹</span><div><h3>Honest prices</h3><p>Prices are shown after Renivet review and approval.</p></div></article></section>
    </main>
    <footer className={styles.footer}><span>Renivet · Independent brands</span><nav aria-label="Policies and account">{policies.slice(0,4).map(policy=><Link key={policy.policyKey} href={`/legal/${policy.policyKey}`}>{policy.title}</Link>)}<Link href="/legal/terms">Terms of use</Link><Link href="/legal/privacy">Privacy notice</Link><Link href="/sign-in">Account</Link></nav></footer>
  </div>;
}
