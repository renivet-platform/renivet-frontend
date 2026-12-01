"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getCurrentSession } from "@/features/identity/auth-api";
import { w2Request } from "@/features/seller/w2-catalog";
import styles from "./storefront-home.module.css";
type Address={id:string;addressData:Record<string,string>;pin:string;isDefault:boolean;rowVersion:number};
type CartLine={id:string;variantId:string;quantity:number;rowVersion:number;title?:string;sku?:string;unitMinor?:number};
type Cart={id:string;rowVersion:number;lines:CartLine[]};
const key=(p:string)=>p+"-"+crypto.randomUUID();

export function AddressBook(){
  const [items,setItems]=useState<Address[]>([]),[error,setError]=useState("");
  const [form,setForm]=useState({line1:"",city:"",state:"",pin:"",name:"",phone:""});
  async function load(){try{setItems((await w2Request<{addresses:Address[]}>(["me","addresses"])).addresses);setError("")}catch{setError("Your addresses are temporarily unavailable.")}}
  useEffect(()=>{void load()},[]);
  async function save(e:React.FormEvent){e.preventDefault();try{const session=await getCurrentSession();await w2Request(["me","addresses"],{method:"POST",body:form,csrfToken:session.csrfToken,idempotencyKey:key("address")});await load()}catch{setError("We could not save that address. Check the PIN and try again.")}}
  return <main className={styles.arrivals} data-screen-id="CU-11"><Link href="/account">← Account</Link><h1>Addresses</h1><p>Keep delivery details ready for checkout.</p>{error?<p role="alert">{error}<button onClick={()=>void load()}>Retry</button></p>:null}<form onSubmit={save} className={styles.trust}><h2>Add an address</h2>{Object.keys(form).map(name=><input key={name} required={name!=="phone"} pattern={name==="pin"?"[1-9][0-9]{5}":undefined} aria-label={name} placeholder={name} value={form[name as keyof typeof form]} onChange={e=>setForm({...form,[name]:e.currentTarget.value})}/>)}<button>Save address</button></form><section className={styles.trust}>{items.map(item=><article key={item.id}><h2>{item.addressData.name||"Address"}</h2><p>{item.addressData.line1}, {item.addressData.city}, {item.addressData.state} · {item.pin}</p><small>{item.isDefault?"Default":"Saved"} · version {item.rowVersion}</small></article>)}</section></main>
}

export function ShoppingBag(){
  const [cart,setCart]=useState<Cart|null>(null),[error,setError]=useState("");
  async function load(){try{setCart(await w2Request<Cart>(["me","cart"]));setError("")}catch{setError("Your bag is temporarily unavailable.")}}
  useEffect(()=>{void load()},[]);
  async function remove(line:CartLine){try{const session=await getCurrentSession();await w2Request(["me","cart","lines",line.id],{method:"DELETE",ifMatch:String(line.rowVersion),csrfToken:session.csrfToken,idempotencyKey:key("remove")});await load()}catch{setError("This bag changed in another tab. Refresh to continue.")}}
  return <main className={styles.arrivals} data-screen-id="CU-12"><Link href="/">← Continue shopping</Link><h1>Shopping bag</h1><p>Prices and availability are checked by Renivet at every change.</p>{error?<p role="alert">{error}<button onClick={()=>void load()}>Retry</button></p>:null}{cart?.lines.map(line=><article className={styles.trust} key={line.id}><h2>{line.title||line.sku||"Published item"}</h2><p>Quantity {line.quantity} · ₹{((line.unitMinor||0)/100).toFixed(2)}</p><button onClick={()=>void remove(line)}>Remove</button></article>)}{cart&&!cart.lines.length?<p>Your bag is empty.</p>:null}</main>
}

export function BuyNow({variantId}:{variantId:string}){
  const [busy,setBusy]=useState(false),[error,setError]=useState("");
  async function start(){setBusy(true);setError("");try{const session=await getCurrentSession();const result=await w2Request<{intentId:string}>(["checkout","buy-now"],{method:"POST",body:{variantId,quantity:1},csrfToken:session.csrfToken,idempotencyKey:key("buy-now")});const quote=await w2Request<{quoteId:string}>(["checkout","quotes"],{method:"POST",body:{source:"BUY_NOW",buyNowIntentId:result.intentId},csrfToken:session.csrfToken,idempotencyKey:key("quote")});window.location.assign("/checkout?quote="+encodeURIComponent(quote.quoteId))}catch{setError("Sign in to continue, or try again when this SKU is available.")}finally{setBusy(false)}}
  return <div><button onClick={()=>void start()} disabled={busy}>{busy?"Preparing…":"Buy now"}</button>{error?<p role="alert">{error}</p>:null}</div>
}

export function CheckoutSummary(){
  const params=useSearchParams();
  const quote=params.get("quote");
  return <main className={styles.arrivals} data-screen-id="CU-13"><Link href="/">← Continue shopping</Link><h1>Checkout</h1><p>Your selected item is isolated from the rest of your bag.</p>{quote?<section className={styles.trust}><h2>Quote ready</h2><p>Quote reference: {quote}</p><p>Delivery serviceability and commercial checkout are unavailable until the approved quote service is connected.</p></section>:<p role="alert">No checkout quote was provided.</p>}</main>;
}
