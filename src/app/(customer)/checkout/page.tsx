"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import styles from "@/features/storefront/storefront-home.module.css";
export default function CheckoutPage(){const params=useSearchParams();const quote=params.get("quote");return <main className={styles.arrivals} data-screen-id="CU-13"><Link href="/">← Continue shopping</Link><h1>Checkout</h1><p>Your selected item is isolated from the rest of your bag.</p>{quote?<section className={styles.trust}><h2>Quote ready</h2><p>Quote reference: {quote}</p><p>Delivery serviceability and commercial checkout are unavailable until the approved quote service is connected.</p></section>:<p role="alert">No checkout quote was provided.</p>}</main>}
