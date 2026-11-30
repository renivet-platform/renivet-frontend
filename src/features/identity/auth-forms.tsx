"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState, type RefObject } from "react";
import {
  AuthApiError,
  createPasswordSession,
  getCurrentSession,
  logoutCurrentSession,
  registerWithEmailAndPassword,
  requestEmailLoginChallenge,
  requestEmailChallenge,
  requestPhoneChallenge,
  requestPhoneRegistrationChallenge,
  requestPhoneLoginChallenge,
  setPhoneForVerification,
  verifyChallenge,
  verifyEmailLogin,
  verifyPhoneChallenge,
  verifyPhoneLogin,
  verifyPhoneRegistration,
} from "./auth-api";
import type { CurrentSession } from "./auth-api";
import { isAcceptedPassphrase, isAcceptedNewPassphrase, MAX_PASSPHRASE_LENGTH, MIN_PASSPHRASE_LENGTH, NEW_PASSPHRASE_MIN_LENGTH, normalizeEmail, normalizeOtpEntry, normalizePhoneNumber, phoneContactErrorMessage } from "./auth-policy";
import { AuthShell } from "./auth-shell";
import { appendReturnTarget, resolvePostSignInPath } from "./auth-routing";
import styles from "./auth.module.css";

function messageFor(error: unknown): string {
  if (!(error instanceof AuthApiError)) return "We could not complete this request. Please try again.";
  if (error.code === "AUTHENTICATION_FAILED") return "We couldn’t sign you in with those details.";
  if (error.code === "AUTH_RATE_LIMITED") return "Too many attempts. Please wait a little and try again.";
  if (error.code === "AUTH_INPUT_INVALID") return "Please check the information and try again.";
  if (error.status === 503) return "Authentication is temporarily unavailable. Please try again shortly.";
  return error.message;
}

function FormMessage({ error, status, id }: { error: string; status: string; id?: string }) {
  if (error) return <p id={id} className={styles.errorBox} role="alert">{error}</p>;
  if (status) return <p className={styles.statusBox} role="status">{status}</p>;
  return null;
}

function OtpInput({ id, value, onChange, inputRef, describedBy, invalid = false }: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  inputRef?: RefObject<HTMLInputElement | null>;
  describedBy?: string;
  invalid?: boolean;
}) {
  const activeIndex = Math.min(value.length, 5);
  return <div className={`${styles.otp} ${invalid ? styles.otpInvalid : ""}`}>
    <input ref={inputRef} id={id} className={styles.otpNative} name="one-time-code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={value} aria-invalid={invalid || undefined} aria-describedby={describedBy} onChange={(event) => onChange(normalizeOtpEntry(event.currentTarget.value))} />
    <div className={styles.otpCells} aria-hidden="true">{Array.from({ length: 6 }, (_, index) => <span className={`${styles.otpCell} ${index === activeIndex ? styles.otpCellActive : ""}`} key={index}>{value[index] ?? ""}</span>)}</div>
  </div>;
}

function PasswordField({ id, label, autoComplete, value, onChange }: {
  id: string; label: string; autoComplete: string; value: string; onChange: (value: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  return <div className={styles.field}>
    <label className={styles.label} htmlFor={id}>{label}</label>
    <div className={styles.passwordRow}>
      <input className={styles.passwordInput} id={id} name={id} type={visible ? "text" : "password"}
        autoComplete={autoComplete} required minLength={autoComplete === "new-password" ? NEW_PASSPHRASE_MIN_LENGTH : MIN_PASSPHRASE_LENGTH} maxLength={MAX_PASSPHRASE_LENGTH} value={value}
        onChange={event => onChange(event.currentTarget.value)} aria-describedby={`${id}-hint`} />
      <button className={styles.togglePassword} type="button" aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
        aria-pressed={visible} onClick={() => setVisible(current => !current)}>{visible ? "Hide" : "Show"}</button>
    </div>
    <p id={`${id}-hint`} className={styles.hint}>{autoComplete === "new-password" ? "Use 15â€“128 characters." : "Use 8â€“128 characters."} Spaces are allowed.</p>
  </div>;
}

export function SignInForm({ nextPath, screenId = "CU-08" }: { nextPath?: string; screenId?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [method, setMethod] = useState<"email" | "phone">(screenId === "AD-01" ? "email" : "phone");
  const [emailPasswordMode, setEmailPasswordMode] = useState(screenId === "AD-01");
  const [phone, setPhone] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [challengeChannel, setChallengeChannel] = useState<"email" | "phone" | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const codeInput = useRef<HTMLInputElement>(null);
  async function continueAfterSignIn() {
    try {
      const session = await getCurrentSession();
      router.replace(resolvePostSignInPath(nextPath, session.destination));
    } catch {
      router.replace("/account");
    }
    router.refresh();
  }
  useEffect(() => { if (challengeId) codeInput.current?.focus(); }, [challengeId]);
  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    if (!isAcceptedPassphrase(password)) { setError("Password must be 8–128 characters."); return; }
    setBusy(true);
    try {
      await createPasswordSession({ email: normalizeEmail(email), password });
      setPassword(""); await continueAfterSignIn();
    } catch (cause) { setError(messageFor(cause)); }
    finally { setBusy(false); }
  }
  async function requestEmailCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setStatus("");
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) { setError("Enter a valid email address."); return; }
    setBusy(true);
    try {
      const challenge = await requestEmailLoginChallenge(normalizedEmail);
      setEmail(normalizedEmail); setChallengeId(challenge.challengeId); setChallengeChannel("email");
      setStatus("If this verified email can sign in, a one-time code will be sent.");
    } catch (cause) { setError(messageFor(cause)); }
    finally { setBusy(false); }
  }
  async function requestPhoneCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setStatus("");
    const normalizedPhone = normalizePhoneNumber(phone);
    if (!normalizedPhone) { setError("Enter a valid Indian mobile number."); return; }
    setBusy(true);
    try {
      const challenge = await requestPhoneLoginChallenge(normalizedPhone);
      setPhone(normalizedPhone); setChallengeId(challenge.challengeId); setChallengeChannel("phone");
      setStatus("If this verified number can sign in, a one-time code will be sent.");
    } catch (cause) { setError(messageFor(cause)); }
    finally { setBusy(false); }
  }
  async function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setStatus("");
    if (!/^\d{6}$/.test(code)) { setError("Enter the six-digit code."); return; }
    setBusy(true);
    try {
      if (challengeChannel === "email") await verifyEmailLogin(challengeId, code);
      else await verifyPhoneLogin(challengeId, code);
      setCode(""); await continueAfterSignIn();
    } catch (cause) {
      setError(cause instanceof AuthApiError && cause.status === 401
        ? "That code could not be verified. It may be incorrect or expired. Request a new code and try again."
        : messageFor(cause));
    }
    finally { setBusy(false); }
  }
  async function resendCode() {
    if (!challengeChannel) return;
    setError(""); setStatus(""); setBusy(true);
    try {
      const challenge = challengeChannel === "email"
        ? await requestEmailLoginChallenge(normalizeEmail(email))
        : await requestPhoneLoginChallenge(normalizePhoneNumber(phone) ?? phone);
      setChallengeId(challenge.challengeId); setCode("");
      setStatus(`If this verified ${challengeChannel === "email" ? "email" : "number"} can sign in, a new code will be sent.`);
    } catch (cause) { setError(messageFor(cause)); }
    finally { setBusy(false); }
  }
  const clearChallenge = () => { setChallengeId(""); setChallengeChannel(null); setCode(""); setError(""); setStatus(""); };
  const customerEntry = screenId === "CU-08";
  const applying = /^\/brands\/join(?:\/application)?(?:[?#]|$)/.test(nextPath ?? "");
  const mobileTab = <button className={customerEntry ? styles.prototypeSegmentButton : styles.secondaryButton} type="button" aria-pressed={method === "phone"} disabled={busy}
    onClick={() => { setMethod("phone"); clearChallenge(); }}>{customerEntry ? "Mobile" : "Phone number"}</button>;
  const emailTab = <button className={customerEntry ? styles.prototypeSegmentButton : styles.secondaryButton} type="button" aria-pressed={method === "email"} disabled={busy}
    onClick={() => { setMethod("email"); setEmailPasswordMode(true); clearChallenge(); }}>{customerEntry ? "Email" : "Email and password"}</button>;
  const description = challengeId
    ? `Enter the six-digit code for ${challengeChannel === "email" ? email : phone}. It expires in five minutes.`
    : customerEntry
      ? applying ? "Sign in or create an account to continue your brand application." : "Sign in or create an account with your mobile number or email."
      : screenId === "AD-01"
        ? "Only invited Renivet staff can sign in here. Brands use the regular sign-in."
        : "Continue with email OTP, your email and password, or a code sent to your verified phone number.";
  return <AuthShell screenId={challengeId && screenId === "CU-08" ? "CU-09B" : screenId} eyebrow="Welcome back"
    title={challengeId ? "Enter your code" : customerEntry ? applying ? "Sign in to apply" : "Welcome to Renivet" : screenId === "AD-01" ? "Renivet staff sign in" : "Sign in to Renivet"}
    description={description}>
    <div className={styles.form}>
      {!challengeId && screenId !== "AD-01" && <div role="group" aria-label="Sign-in method" className={screenId === "CU-08" ? styles.prototypeSegments : styles.formLinks}>
        {customerEntry ? <>{mobileTab}{emailTab}</> : <>{emailTab}{mobileTab}</>}
      </div>}
      {!challengeId && method === "email" && emailPasswordMode ? <form className={styles.form} onSubmit={submitEmail}>
        <FormMessage error={error} status={status} />
        <div className={styles.field}><label className={styles.label} htmlFor="signin-email">{screenId === "AD-01" ? "Work email" : "Email address"}</label>
          <input className={styles.input} id="signin-email" name="email" type="email" autoComplete="username" inputMode="email" maxLength={254} required value={email} onChange={event => setEmail(event.currentTarget.value)} /></div>
        <PasswordField id="signin-password" label="Password" autoComplete="current-password" value={password} onChange={setPassword} />
        {screenId === "AD-01" ? <p className={styles.hint}>Locked out? Ask a platform admin to resend your invitation.</p> : <div className={styles.formLinks}><Link className={styles.link} href={appendReturnTarget("/recover", nextPath)}>Forgot password?</Link><Link className={styles.link} href={appendReturnTarget("/register", nextPath)}>Create account</Link></div>}
        <button className={styles.primaryButton} type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        {screenId !== "AD-01" && <button className={styles.secondaryButton} type="button" disabled={busy} onClick={() => { setEmailPasswordMode(false); setError(""); setStatus(""); }}>Use a one-time email code</button>}
      </form> : !challengeId && method === "email" ? <form className={styles.form} onSubmit={requestEmailCode}>
        <FormMessage error={error} status={status} />
        <div className={styles.field}><label className={styles.label} htmlFor="signin-email-otp">Email address</label>
          <input className={styles.input} id="signin-email-otp" name="email" type="email" autoComplete="email" inputMode="email" maxLength={254} required value={email} placeholder="you@example.com" aria-describedby="signin-email-otp-hint" onChange={event => setEmail(event.currentTarget.value)} />
          <p id="signin-email-otp-hint" className={styles.hint}>Use an email address already verified with Renivet.</p></div>
        <button className={styles.primaryButton} type="submit" disabled={busy}>{busy ? "Sending code…" : "Continue"}</button>
        <button className={styles.secondaryButton} type="button" disabled={busy} onClick={() => { setEmailPasswordMode(true); setError(""); setStatus(""); }}>Sign in with password</button>
      </form> : !challengeId ? <form className={styles.form} onSubmit={requestPhoneCode}>
        <FormMessage error={error} status={status} />
        <div className={styles.field}><label className={styles.label} htmlFor="signin-phone">Mobile number</label>
          <div className={styles.prototypePhoneInput}><span aria-hidden="true" className={styles.prototypeDialCode}>+91</span><input className={styles.input} id="signin-phone" name="tel" type="tel" autoComplete="tel-national" inputMode="tel" maxLength={20} required placeholder="Enter mobile number" value={phone} aria-describedby="signin-phone-hint" onChange={event => setPhone(event.currentTarget.value)} /></div>
          <p id="signin-phone-hint" className={styles.hint}>We’ll send a six-digit code to your verified mobile number.</p></div>
        <button className={styles.primaryButton} type="submit" disabled={busy}>{busy ? "Sending code…" : "Continue"}</button>
      </form> : <form className={styles.form} onSubmit={verifyCode}>
        <FormMessage error={error} status={status} />
        <div className={styles.field}><label className={styles.label} htmlFor={challengeChannel === "phone" ? "signin-phone-code" : "signin-otp-code"}>Six-digit sign-in code</label>
          <OtpInput inputRef={codeInput} id={challengeChannel === "phone" ? "signin-phone-code" : "signin-otp-code"} value={code} onChange={setCode} describedBy="signin-code-hint" invalid={Boolean(error)} />
          <p id="signin-code-hint" className={styles.hint}>Never share this code.</p></div>
        <button className={styles.primaryButton} type="submit" disabled={busy}>{busy ? "Signing in…" : "Verify code and sign in"}</button>
        <button className={styles.secondaryButton} type="button" disabled={busy} onClick={() => void resendCode()}>{busy ? "Sending…" : "Resend code"}</button>
        <button className={styles.secondaryButton} type="button" disabled={busy} onClick={clearChallenge}>Use a different {challengeChannel === "email" ? "email" : "number"}</button>
      </form>}
      {!challengeId && customerEntry && <>
        {!emailPasswordMode || method === "phone" ? <Link className={styles.link} href={appendReturnTarget("/register", nextPath)}>Create an account</Link> : null}
        <details className={styles.v8AuthOptions}>
          <summary>Other account and workspace options</summary>
          <div className={styles.v8AuthOptionLinks}>
            <Link href={appendReturnTarget("/recover", nextPath)}>Recover your account</Link>
            <Link href="/sign-in?next=%2Fbrands">Brand workspace sign-in</Link>
            <Link href="/operations/sign-in">Administrator sign-in</Link>
          </div>
        </details>
      </>}
    </div>
  </AuthShell>;
}
export function RegisterForm({ nextPath }: { nextPath?: string }) {
  const router = useRouter();
  const [method, setMethod] = useState<"phone" | "email">("email");
  const [phone, setPhone] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [challengeId, setChallengeId] = useState(""); const [code, setCode] = useState(""); const [verified, setVerified] = useState(false);
  const [error, setError] = useState(""); const [status, setStatus] = useState(""); const [busy, setBusy] = useState(false);
  const codeInput = useRef<HTMLInputElement>(null);
  const successLink = useRef<HTMLAnchorElement>(null);
  async function continueAfterSignIn() {
    try {
      const session = await getCurrentSession();
      router.replace(resolvePostSignInPath(nextPath, session.destination));
    } catch {
      router.replace("/account");
    }
    router.refresh();
  }
  useEffect(() => { if (challengeId) codeInput.current?.focus(); }, [challengeId]);
  useEffect(() => { if (verified) successLink.current?.focus(); }, [verified]);

  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setStatus("");
    if (method === "email" && !isAcceptedNewPassphrase(password)) { setError("New passwords must be 15â€“128 characters."); return; }
    setBusy(true);
    try {
      if (method === "phone") {
        const normalized = normalizePhoneNumber(phone);
        if (!normalized) { setError("Enter a valid Indian mobile number."); return; }
        const challenge = await requestPhoneRegistrationChallenge(normalized);
        setPhone(normalized); setChallengeId(challenge.challengeId);
        setStatus("If this number can be registered, weâ€™ll send a one-time code. Your account is activated after verification.");
      } else {
        const canonicalEmail = normalizeEmail(email);
        await registerWithEmailAndPassword({ email: canonicalEmail, password });
        setPassword("");
        const challenge = await requestEmailChallenge({ channel: "email", purpose: "email_verification", destination: canonicalEmail });
        setChallengeId(challenge.challengeId); setStatus("If this email can be registered, a verification code will be sent. Enter it below to verify your address.");
      }
    } catch (cause) { setError(messageFor(cause)); }
    finally { setBusy(false); }
  }

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setStatus("");
    if (!/^\d{6}$/.test(code)) { setError("Enter the six-digit code."); return; }
    setBusy(true);
    try {
      if (method === "phone") {
        await verifyPhoneRegistration(challengeId, code);
        setCode(""); await continueAfterSignIn();
      } else {
        await verifyChallenge(challengeId, { purpose: "email_verification", code });
        setCode(""); setChallengeId(""); setVerified(true);
      }
    } catch (cause) { setError(messageFor(cause)); }
    finally { setBusy(false); }
  }

  async function resend() {
    setError(""); setStatus(""); setBusy(true);
    try {
      const challenge = method === "phone"
        ? await requestPhoneRegistrationChallenge(normalizePhoneNumber(phone) ?? phone)
        : await requestEmailChallenge({ channel: "email", purpose: "email_verification", destination: normalizeEmail(email) });
      setCode(""); setChallengeId(challenge.challengeId);
      setStatus(method === "phone" ? "If this number can be registered, a new code will be sent." : "If this email can be registered, a new verification code will be sent.");
    } catch (cause) { setError(messageFor(cause)); }
    finally { setBusy(false); }
  }

  return <AuthShell screenId={verified ? "CU-09W" : challengeId ? "CU-09B" : "CU-09A"} eyebrow="Join Renivet" title="Create your account" description={method === "phone" ? "Use your phone number and a one-time SMS code. No password is needed." : "Start with an email address and a password. Weâ€™ll ask you to verify your email."}>
    {verified ? <div className={styles.form}><p className={styles.successBox} role="status" tabIndex={-1}>Your email is verified. You can now sign in.</p><Link ref={successLink} className={styles.primaryButton} href={appendReturnTarget("/sign-in", nextPath)}>Go to sign in</Link></div>
      : <>
      <div role="group" aria-label="Registration method" className={styles.methodSelector}>
        <button className={styles.secondaryButton} type="button" aria-pressed={method === "phone"} onClick={() => { setMethod("phone"); setChallengeId(""); setCode(""); setError(""); setStatus(""); }}>Phone number</button>
        <button className={styles.secondaryButton} type="button" aria-pressed={method === "email"} onClick={() => { setMethod("email"); setChallengeId(""); setCode(""); setError(""); setStatus(""); }}>Email and password</button>
      </div>
      {!challengeId ? <form className={styles.form} onSubmit={register}>
        <FormMessage id="register-form-error" error={error} status={status} />
        {method === "phone" ? <div className={styles.field}><label className={styles.label} htmlFor="register-phone">Phone number</label>
          <input className={styles.input} id="register-phone" name="tel" type="tel" autoComplete="tel" inputMode="tel" maxLength={20}
            required value={phone} aria-invalid={error ? true : undefined} aria-describedby={error ? "register-form-error" : "register-phone-hint"} onChange={event => { setPhone(event.currentTarget.value); setError(""); }} />
          <p className={styles.hint} id="register-phone-hint">Weâ€™ll text a code to verify this number before activating your account.</p></div> : <>
          <div className={styles.field}><label className={styles.label} htmlFor="register-email">Email address</label>
            <input className={styles.input} id="register-email" name="email" type="email" autoComplete="email" inputMode="email" maxLength={254}
              required value={email} aria-invalid={error ? true : undefined} aria-describedby={error ? "register-form-error" : "register-email-hint"} onChange={event => { setEmail(event.currentTarget.value); setError(""); }} />
            <p className={styles.hint} id="register-email-hint">We use your email to verify and protect your account.</p></div>
          <PasswordField id="register-password" label="Create password" autoComplete="new-password" value={password} onChange={setPassword} />
          <p className={styles.hint}>We wonâ€™t reveal whether an email address already has an account.</p>
        </>}
        <button className={styles.primaryButton} type="submit" disabled={busy}>{busy ? "Sending codeâ€¦" : method === "phone" ? "Continue with phone" : "Create account"}</button>
        <p className={styles.hint}>Account notice: we use {method === "phone" ? "your phone number" : "your email address"} to create and verify your account and send essential account messages. This provisional notice is for controlled development.</p>
        <p className={styles.hint}>Already have an account? <Link className={styles.link} href={appendReturnTarget("/sign-in", nextPath)}>Sign in</Link></p>
      </form> : <form className={styles.form} onSubmit={verify}>
        <FormMessage id="register-code-error" error={error} status={status} />
        <p className={styles.statusBox} role="status">Enter the six-digit code sent to <strong>{method === "phone" ? phone : normalizeEmail(email)}</strong>. It expires in five minutes.</p>
        <div className={styles.field}><label className={styles.label} htmlFor="register-code">Six-digit verification code</label>
          <OtpInput inputRef={codeInput} id="register-code" value={code} invalid={Boolean(error)} describedBy={error ? "register-code-error" : "register-code-hint"} onChange={(value) => { setCode(value); setError(""); }} />
          <p id="register-code-hint" className={styles.hint}>You can paste the full code. Never share it with anyone.</p></div>
        <button className={styles.primaryButton} type="submit" disabled={busy}>{busy ? "Verifyingâ€¦" : method === "phone" ? "Verify and create account" : "Verify email"}</button>
        <button className={styles.secondaryButton} type="button" disabled={busy} onClick={() => void resend()}>{busy ? "Sendingâ€¦" : "Resend code"}</button>
        <button className={styles.secondaryButton} type="button" disabled={busy} onClick={() => { setChallengeId(""); setCode(""); setError(""); setStatus(""); }}>Use a different {method === "phone" ? "number" : "email"}</button>
      </form>}</>}
  </AuthShell>;
}
export function RecoveryForm({ nextPath, screenId = "CU-09C" }: { nextPath?: string; screenId?: string }) {
  const [email, setEmail] = useState(""); const [challengeId, setChallengeId] = useState(""); const [resetDone, setResetDone] = useState(false);
  const [code, setCode] = useState(""); const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState(""); const [status, setStatus] = useState(""); const [busy, setBusy] = useState(false);
  const codeInput = useRef<HTMLInputElement>(null);
  const signInLink = useRef<HTMLAnchorElement>(null);
  useEffect(() => { if (challengeId) codeInput.current?.focus(); }, [challengeId]);
  useEffect(() => { if (resetDone) signInLink.current?.focus(); }, [resetDone]);
  async function request(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setStatus(""); setBusy(true);
    try {
      const result = await requestEmailChallenge({ channel: "email", purpose: "password_recovery", destination: normalizeEmail(email) });
      setChallengeId(result.challengeId); setStatus("If the address is eligible, a recovery code will be sent.");
    } catch (cause) { setError(messageFor(cause)); }
    finally { setBusy(false); }
  }
  async function reset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setStatus("");
    if (!/^\d{6}$/.test(code)) { setError("Enter the six-digit code."); return; }
    if (!isAcceptedNewPassphrase(newPassword)) { setError("New passwords must be 15â€“128 characters."); return; }
    setBusy(true);
    try {
      await verifyChallenge(challengeId, { purpose: "password_recovery", code, newPassword });
      setChallengeId(""); setCode(""); setNewPassword(""); setResetDone(true);
    } catch (cause) { setError(messageFor(cause)); }
    finally { setBusy(false); }
  }
  async function resend() {
    setError(""); setStatus(""); setBusy(true);
    try {
      const result = await requestEmailChallenge({ channel: "email", purpose: "password_recovery", destination: normalizeEmail(email) });
      setCode("");
      setChallengeId(result.challengeId);
      setStatus("If the address is eligible, a new recovery code will be sent.");
    } catch (cause) { setError(messageFor(cause)); }
    finally { setBusy(false); }
  }
  return <AuthShell screenId={challengeId ? "CU-09D" : screenId} eyebrow="Account recovery" title={challengeId ? "Choose a new password" : "Reset your password"} description={challengeId ? "Enter the code sent to your email and choose a secure new password." : "Request a one-time code using the email on your account."}>
    {resetDone ? <div className={styles.form}><p className={styles.successBox} role="status">If the code was valid, your password has been reset.</p><Link ref={signInLink} className={styles.primaryButton} href={appendReturnTarget("/sign-in", nextPath)}>Sign in with your new password</Link></div>
      : !challengeId ? <form className={styles.form} onSubmit={request}>
      <FormMessage id="recovery-form-error" error={error} status={status} />
      <div className={styles.field}><label className={styles.label} htmlFor="recovery-email">Email address</label>
        <input className={styles.input} id="recovery-email" name="email" type="email" autoComplete="email" inputMode="email" maxLength={254}
          required value={email} aria-invalid={error ? true : undefined} aria-describedby={error ? "recovery-form-error" : "recovery-email-hint"} onChange={event => { setEmail(event.currentTarget.value); setError(""); }} />
        <p className={styles.hint} id="recovery-email-hint">For your privacy, the response is the same whether the address is eligible.</p></div>
      <button className={styles.primaryButton} type="submit" disabled={busy}>{busy ? "Requesting codeâ€¦" : "Send recovery code"}</button>
      <Link className={styles.link} href={appendReturnTarget("/sign-in", nextPath)}>Back to sign in</Link>
    </form> : <form className={styles.form} onSubmit={reset}>
      <FormMessage id="recovery-code-error" error={error} status={status} />
      <p className={styles.statusBox} role="status">Enter the six-digit code sent to the email address. It expires in five minutes.</p>
      <div className={styles.field}><label className={styles.label} htmlFor="recovery-code">Six-digit recovery code</label>
        <OtpInput inputRef={codeInput} id="recovery-code" value={code} invalid={Boolean(error)} describedBy={error ? "recovery-code-error" : "recovery-code-hint"} onChange={(value) => { setCode(value); setError(""); }} />
        <p className={styles.hint} id="recovery-code-hint">You can paste the full code. Never share it with anyone.</p></div>
      <PasswordField id="recovery-password" label="New password" autoComplete="new-password" value={newPassword} onChange={setNewPassword} />
      <button className={styles.primaryButton} type="submit" disabled={busy}>{busy ? "Resetting passwordâ€¦" : "Reset password"}</button>
      <button className={styles.secondaryButton} type="button" disabled={busy} onClick={() => void resend()}>{busy ? "Sendingâ€¦" : "Resend code"}</button>
      <button className={styles.secondaryButton} type="button" disabled={busy} onClick={() => { setChallengeId(""); setCode(""); setError(""); setStatus(""); }}>Use a different email</button>
    </form>}
  </AuthShell>;
}

function PhoneVerificationPanel({ csrfToken, initiallyVerified, onVerificationChange }: {
  csrfToken: string;
  initiallyVerified: boolean;
  onVerificationChange: (verified: boolean) => void;
}) {
  const [phone, setPhone] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [code, setCode] = useState("");
  const [phase, setPhase] = useState<"enter" | "code" | "verified">(initiallyVerified ? "verified" : "enter");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function requestCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setStatus("");
    const normalizedPhone = normalizePhoneNumber(phone);
    if (!normalizedPhone) { setError("Enter a valid Indian mobile number with 10 digits."); return; }
    setBusy(true);
    try {
      const attached = await setPhoneForVerification(normalizedPhone, csrfToken);
      setPhone(normalizedPhone);
      onVerificationChange(!attached.verificationRequired);
      if (!attached.verificationRequired) {
        setPhase("verified");
        return;
      }
      const challenge = await requestPhoneChallenge({ channel: "phone", purpose: "phone_verification", destination: normalizedPhone });
      setChallengeId(challenge.challengeId);
      setPhase("code");
      setStatus("If this number can be verified, a code will be sent. Enter the six-digit code here.");
    } catch (cause) {
      const phoneError = cause instanceof AuthApiError ? phoneContactErrorMessage(cause.code, cause.status) : null;
      setError(phoneError ?? messageFor(cause));
    }
    finally { setBusy(false); }
  }

  async function verifyPhone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setStatus("");
    if (!/^\d{6}$/.test(code)) { setError("Enter the six-digit code."); return; }
    setBusy(true);
    try {
      await verifyPhoneChallenge(challengeId, { purpose: "phone_verification", code });
      onVerificationChange(true);
      setCode(""); setChallengeId(""); setPhase("verified");
    } catch (cause) { setError(messageFor(cause)); }
    finally { setBusy(false); }
  }

  function changeNumber() {
    setCode(""); setChallengeId(""); setError(""); setStatus(""); setPhase("enter");
  }

  return <section className={styles.subForm} aria-labelledby="phone-verification-heading">
    <hr className={styles.separator} />
    <div>
      <h2 className={styles.sectionHeading} id="phone-verification-heading">Phone number</h2>
      <p className={styles.hint}>{initiallyVerified ? "Your phone is verified and can be used for SMS sign-in. Reset your password through your verified email." : "Add and verify an Indian mobile number for SMS sign-in. Reset your password through your verified email."}</p>
    </div>
    {phase === "verified" ? <div className={styles.form}>
      <p className={styles.successBox} role="status">Your phone number is verified for this account.</p>
      <button className={styles.secondaryButton} type="button" onClick={changeNumber}>Change phone number</button>
    </div> : phase === "code" ? <form className={styles.form} onSubmit={verifyPhone}>
      <FormMessage error={error} status={status} />
      <div className={styles.field}>
        <label className={styles.label} htmlFor="account-phone-code">Six-digit verification code</label>
        <OtpInput id="account-phone-code" value={code} onChange={setCode} />
      </div>
      <button className={styles.primaryButton} type="submit" disabled={busy}>{busy ? "Verifyingâ€¦" : "Verify phone number"}</button>
      <button className={styles.secondaryButton} type="button" disabled={busy} onClick={changeNumber}>Use a different number</button>
    </form> : <form className={styles.form} onSubmit={requestCode}>
      <FormMessage error={error} status={status} />
      <div className={styles.field}>
        <label className={styles.label} htmlFor="account-phone">Indian mobile number</label>
        <input className={styles.input} id="account-phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={20}
          placeholder="+91 98765 43210" aria-describedby="account-phone-hint" required value={phone} onChange={event => setPhone(event.currentTarget.value)} />
        <p className={styles.hint} id="account-phone-hint">Weâ€™ll text a one-time code to confirm this number belongs to you.</p>
      </div>
      <button className={styles.primaryButton} type="submit" disabled={busy}>{busy ? "Sending codeâ€¦" : "Add phone and send code"}</button>
    </form>}
  </section>;
}

export function AccountSession() {
  const router = useRouter();
  const [state, setState] = useState<"loading" | "ready" | "expired" | "error">("loading");
  const [csrf, setCsrf] = useState(""); const [error, setError] = useState("");
  const [account, setAccount] = useState<CurrentSession["account"] | null>(null);
  const [profile, setProfile] = useState<CurrentSession["profile"]>();
  const [destination, setDestination] = useState<CurrentSession["destination"] | null>(null);
  const [destinationChoiceOpen, setDestinationChoiceOpen] = useState(false);
  const [signOutBusy, setSignOutBusy] = useState(false);
  const [showPhoneSetup, setShowPhoneSetup] = useState(true);
  async function inspect() {
    setState("loading"); setError("");
    try {
      const session = await getCurrentSession();
      setCsrf(session.csrfToken);
      setAccount(session.account);
      setProfile(session.profile);
      setDestination(session.destination);
      setState("ready");
    }
    catch (cause) {
      if (cause instanceof AuthApiError && cause.status === 401) setState("expired");
      else { setError(messageFor(cause)); setState("error"); }
    }
  }
  // Load on mount without placing session data in browser storage or URLs.
  useEffect(() => { void inspect(); }, []);
  async function signOut() {
    if (signOutBusy || !csrf) return;
    setError(""); setSignOutBusy(true);
    try { await logoutCurrentSession(csrf); setCsrf(""); setAccount(null); router.replace("/sign-in"); router.refresh(); }
    catch (cause) { setError(messageFor(cause)); }
    finally { setSignOutBusy(false); }
  }
  function doThisLater() {
    if (!destination) { setError("We couldn’t confirm where your account should go. Try again."); return; }
    if (destination.kind === "storefront") { router.replace("/"); router.refresh(); return; }
    if (destination.kind === "operations") { router.replace("/operations"); router.refresh(); return; }
    if (destination.brands.length === 1) {
      router.replace(`/brands/${encodeURIComponent(destination.brands[0].id)}/products`);
      router.refresh();
      return;
    }
    setDestinationChoiceOpen(true);
  }
  return <AuthShell screenId="CU-09E" eyebrow="Your account" title="Account & security" description="Manage your verified contacts, current session and workspace access.">
    {state === "loading" && <p className={styles.loading} role="status">Checking your sessionâ€¦</p>}
    {state === "ready" && account && <div className={styles.accountSecurityGrid}>
      <section className={styles.accountSecurityPanel} aria-labelledby="account-contacts-heading">
        <h2 className={styles.sectionHeading} id="account-contacts-heading">Verified contacts</h2>
        <dl className={styles.accountContactList}>
          {profile?.email && <div><dt>Email</dt><dd>{profile.email}</dd></div>}
          <div><dt>Mobile</dt><dd>{account.phoneVerified ? "Verified" : "Not verified"}</dd></div>
        </dl>
        {account.signInMethod === "phone"
          ? <section className={styles.subForm} aria-labelledby="phone-sign-in-heading">
            <hr className={styles.separator} />
            <h2 className={styles.sectionHeading} id="phone-sign-in-heading">Phone sign-in</h2>
            <p className={styles.hint}>Your phone number is verified and is used to sign in with a one-time code. You donâ€™t need to add it again here.</p>
            {account.phoneVerified && <p className={styles.successBox} role="status">Phone number verified</p>}
          </section>
          : <>
            <section className={styles.subForm} aria-labelledby="account-recovery-heading">
              <hr className={styles.separator} />
              <h2 className={styles.sectionHeading} id="account-recovery-heading">Account recovery</h2>
              <p className={styles.hint}>{account.phoneVerified
                ? "Reset your password with your verified email. If you canâ€™t access that email, use Phone number on the sign-in page to get back into your account."
                : "Reset your password with your verified email. If you canâ€™t access that email, add and verify a phone to use SMS sign-in as another way back into your account, or do it later."}</p>
              <div className={styles.formLinks}>
                <Link className={styles.link} href="/recover">Reset password with email</Link>
                {account.phoneVerified
                  ? <p className={styles.hint}>Your phone is verified and can be used for sign-in.</p>
                  : <button className={styles.secondaryButton} type="button" onClick={() => setShowPhoneSetup(current => !current)}>
                    {showPhoneSetup ? "Hide phone setup" : "Add a phone number"}
                  </button>}
              </div>
            </section>
            {showPhoneSetup && <PhoneVerificationPanel
              csrfToken={csrf}
              initiallyVerified={account.phoneVerified}
              onVerificationChange={(phoneVerified) => setAccount(current => current && { ...current, phoneVerified })}
            />}
          </>}
      </section>
      <section className={styles.accountSecurityPanel} aria-labelledby="account-session-heading">
        <h2 className={styles.sectionHeading} id="account-session-heading">Current session</h2>
        <p className={styles.successBox} role="status">You are signed in.</p>
        {error && <FormMessage error={error} status="" />}
        <div className={styles.formLinks}>
          <button className={styles.secondaryButton} type="button" onClick={doThisLater}>
            Do this later
          </button>
        </div>
        {destinationChoiceOpen && destination?.kind === "brands" && <section className={styles.subForm} aria-labelledby="brand-destination-heading">
          <h2 className={styles.sectionHeading} id="brand-destination-heading">Choose a brand workspace</h2>
          <p className={styles.hint}>Your account has access to more than one approved brand.</p>
          <div className={styles.formLinks}>
            {destination.brands.map((brand) => <button className={styles.secondaryButton} type="button" key={brand.id}
              onClick={() => { router.replace(`/brands/${encodeURIComponent(brand.id)}/products`); router.refresh(); }}>
              {brand.name}
            </button>)}
          </div>
        </section>}
        <button className={styles.primaryButton} type="button" onClick={signOut} disabled={signOutBusy}>
          {signOutBusy ? "Signing outâ€¦" : "Sign out"}
        </button>
      </section>
    </div>}
    {state === "expired" && <div className={styles.form}><p className={styles.statusBox}>Your session has expired. Sign in to continue.</p><Link className={styles.primaryButton} href="/sign-in">Go to sign in</Link></div>}
    {state === "error" && <div className={styles.form}><FormMessage error={error} status=""/><button className={styles.secondaryButton} type="button" onClick={() => void inspect()}>Try again</button></div>}
  </AuthShell>;
}
