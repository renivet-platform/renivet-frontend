"use client";
import { useEffect, useState } from "react";
import { w2Request, W2ApiError } from "../seller/w2-catalog";

export function AdminCommerceExceptions() {
  const [payments, setPayments] = useState<unknown[]>([]), [journals, setJournals] = useState<unknown[]>([]), [error, setError] = useState("");
  useEffect(() => { Promise.all([w2Request<{items?:unknown[]}>(["admin", "payment-exceptions"]), w2Request<{items?:unknown[]}>(["admin", "journals"])]).then(([p,j]) => { setPayments(p.items ?? []); setJournals(j.items ?? []); }).catch((e) => setError(e instanceof W2ApiError && e.status === 403 ? "You do not have permission to view commerce exceptions." : "Commerce exceptions are temporarily unavailable.")); }, []);
  return <main style={{maxWidth:1100,margin:"0 auto",padding:"48px 24px"}}><p style={{letterSpacing:".14em",fontSize:12,color:"#58728b"}}>OPERATIONS / EXCEPTIONS</p><h1>Commerce exceptions and journals</h1>{error ? <p role="alert">{error}</p> : <><section aria-labelledby="payment-exceptions"><h2 id="payment-exceptions">Payment and refund exceptions</h2>{payments.length ? <pre style={{whiteSpace:"pre-wrap"}}>{JSON.stringify(payments,null,2)}</pre> : <p>No payment exceptions require action.</p>}</section><section aria-labelledby="financial-journals"><h2 id="financial-journals">Financial journals</h2>{journals.length ? <pre style={{whiteSpace:"pre-wrap"}}>{JSON.stringify(journals,null,2)}</pre> : <p>No journal entries returned.</p>}</section></>}</main>;
}
