"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, LockKeyhole, ScanEye } from "lucide-react";
import { Button, Field } from "../../../../packages/ui/controls";
import { changeDemo } from "./session";
import { sample, validateSample, verifyCode, type Method } from "./demo";
export type Entry = "login" | "register" | "forgot";
type Step = Entry | "otp" | "reset" | "google" | "done";
const titles: Record<Step, string> = {
  login: "Welcome back",
  register: "Create a demo account",
  forgot: "Recover your account",
  otp: "Verify your code",
  reset: "Choose a sample password",
  google: "Google Sign-In preview",
  done: "Demo complete",
};
export default function AccountForm({ entry }: { entry: Entry }) {
  const [step, setStep] = useState<Step>(entry),
    [method, setMethod] = useState<Method>("email"),
    [identity, setIdentity] = useState(""),
    [password, setPassword] = useState(""),
    [code, setCode] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [revealFields, setRevealFields] = useState(0);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const previous = useRef(step);
  useEffect(() => {
    if (previous.current !== step) {
      titleRef.current?.focus();
      previous.current = step;
    }
  }, [step]);
  const move = (next: Step) => {
    setError("");
    setStep(next);
    setRevealFields((n) => n + 1);
  };
  function finish() {
    if (entry !== "forgot")
      changeDemo((s) => ({
        ...s,
        member: true,
        preference: s.member ? s.preference : "Any seat",
      }));
    move("done");
  }
  function fill() {
    setError("");
    setIdentity(method === "email" ? sample.email : sample.mobile);
    setPassword(sample.password);
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    let issue = "";
    if (step === "otp" && !verifyCode(code))
      issue = "Select the displayed demo code and try again.";
    else if (step === "reset" && password !== sample.password)
      issue = "Choose the strong sample password.";
    else if (step === "forgot" && identity !== sample.email)
      issue = "Choose the sample email to continue.";
    else if (step === "register" || step === "login")
      issue = validateSample(method, identity, password);
    if (issue) {
      setError(issue);
      return;
    }
    setError("");
    setBusy(true);
    await new Promise((resolve) => setTimeout(resolve, 220));
    setBusy(false);
    if (step === "otp") {
      if (entry === "forgot") {
        setPassword("");
        move("reset");
      } else finish();
    } else if (
      step === "google" ||
      step === "reset" ||
      (step === "login" && method === "email")
    )
      finish();
    else {
      setCode("");
      move("otp");
    }
  }
  const identityField =
    step === "login" || step === "register" || step === "forgot";
  return (
    <main id="content" className="wrap auth-page">
      <aside className="account-art">
        <ScanEye size={35} />
        <div>
          <p>Wankhede Stadium · Mumbai</p>
          <h2>A seat worth saving.</h2>
          <p>Keep the experiences you want to come back to.</p>
        </div>
      </aside>
      <section className="auth-sheet">
        <a href="/" className="back-home">
          ← Back to discovery
        </a>
        <p className="demo-label">
          <LockKeyhole size={14} /> Simulated account
        </p>
        <h1 ref={titleRef} tabIndex={-1}>
          {titles[step]}
        </h1>
        <p className="auth-caption">
          {step === "otp"
            ? "Use demo code 246810. This preview sends no message."
            : step === "done"
              ? entry === "forgot"
                ? "Your sample password reset is complete."
                : "Your demo profile is ready in this tab."
              : step === "google"
                ? "Preview the provider step with the fixed demo identity."
                : "Use the supplied samples. Personal credentials are never required."}
        </p>
        {step === "done" ? (
          <div className="form-stack">
            <CheckCircle2 size={30} />
            <a
              className="action"
              href={entry === "forgot" ? "/account/login" : "/profile"}
            >
              {entry === "forgot" ? "Return to sign in" : "Open your profile"}
              <ArrowRight size={16} />
            </a>
          </div>
        ) : (
          <form
            onSubmit={submit}
            className="form-stack"
            aria-busy={busy}
            noValidate
          >
            <fieldset disabled={busy} className="form-stack">
              {identityField && (
                <>
                  {step !== "forgot" && (
                    <div
                      aria-label="Contact method"
                      role="group"
                      className="method"
                    >
                      {(["email", "mobile"] as const).map((m) => (
                        <Button
                          key={m}
                          aria-pressed={method === m}
                          onClick={() => {
                            setMethod(m);
                            setIdentity("");
                            setPassword("");
                            setError("");
                          }}
                        >
                          {m === "email" ? "Email" : "Mobile +91"}
                        </Button>
                      ))}
                    </div>
                  )}
                  <Field
                    label={
                      method === "email"
                        ? "Email address"
                        : "Indian mobile number (+91)"
                    }
                    readOnly
                    type={method === "email" ? "email" : "tel"}
                    autoComplete="off"
                    value={identity}
                    placeholder={
                      method === "email"
                        ? "guest@example.invalid"
                        : "00000 00000"
                    }
                    error={error && !identity ? error : undefined}
                  />
                  {step !== "forgot" && method === "email" && (
                    <Field
                      key={revealFields}
                      label="Sample password"
                      readOnly
                      type="password"
                      autoComplete="off"
                      value={password}
                      error={error && identity ? error : undefined}
                      hint={
                        entry === "register"
                          ? password === sample.password
                            ? "Strong sample · 15 characters"
                            : "Use the strong sample password."
                          : undefined
                      }
                    />
                  )}
                  <Button onClick={fill}>Use demo details</Button>
                </>
              )}
              {step === "otp" && (
                <>
                  <Field
                    label="Verification code"
                    readOnly
                    value={code}
                    placeholder="6 digits"
                    error={error || undefined}
                  />
                  <div className="sample-choices">
                    <Button
                      onClick={() => {
                        setCode(sample.otp);
                        setError("");
                      }}
                    >
                      Use demo code
                    </Button>
                    <Button
                      onClick={() => {
                        setCode("000000");
                        setError("");
                      }}
                    >
                      Try incorrect code
                    </Button>
                  </div>
                </>
              )}
              {step === "reset" && (
                <>
                  <Field
                    key={revealFields}
                    label="New sample password"
                    readOnly
                    type="password"
                    value={password}
                    error={error || undefined}
                    hint={
                      password === sample.password
                        ? "Strong sample · 15 characters"
                        : password
                          ? "Weak sample · 4 characters"
                          : "Choose a sample below."
                    }
                  />
                  <div className="sample-choices">
                    <Button
                      onClick={() => {
                        setPassword(sample.password);
                        setError("");
                      }}
                    >
                      Use strong sample
                    </Button>
                    <Button
                      onClick={() => {
                        setPassword("demo");
                        setError("");
                      }}
                    >
                      Try weak sample
                    </Button>
                  </div>
                </>
              )}
              {step === "google" && (
                <Field
                  label="Simulated Google identity"
                  readOnly
                  value={sample.email}
                />
              )}
              <Button type="submit" variant="primary">
                {busy
                  ? "Checking sample…"
                  : step === "register"
                    ? "Create demo account"
                    : step === "otp"
                      ? "Verify code"
                      : step === "forgot"
                        ? "Continue to verification"
                        : step === "reset"
                          ? "Reset sample password"
                          : step === "google"
                            ? "Continue as demo member"
                            : method === "mobile"
                              ? "Continue to verification"
                              : "Sign in"}
                <ArrowRight size={16} />
              </Button>
            </fieldset>
            {(step === "login" || step === "register") && (
              <Button disabled={busy} onClick={() => move("google")}>
                Continue with Google
              </Button>
            )}
            {step === "login" && (
              <div className="form-links">
                <a href="/account/forgot">Forgot password?</a>
                <a href="/account/register">Create an account</a>
              </div>
            )}
            {step !== "login" && <a href="/account/login">Back to sign in</a>}
          </form>
        )}
        <a className="guest-link" href="/discover">
          Continue exploring as a guest
        </a>
      </section>
    </main>
  );
}

// A native POST under no-referrer sends an opaque Origin. A same-site
// Fetch request in cors mode retains the exact Origin without a Referer.
export function ProviderLogin() {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const active = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      active.current?.abort();
    },
    [],
  );
  async function start() {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setFailed(false);
    setBusy(true);
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch("/v1/account/login", {
        method: "POST",
        mode: "cors",
        credentials: "same-origin",
        redirect: "error",
        headers: { "X-PMV-Login": "navigate" },
        signal: controller.signal,
      });
      const destination = response.headers.get("location");
      if (response.status !== 204 || !destination) throw Error();
      const url = new URL(destination);
      if (url.protocol !== "https:" || url.username || url.password)
        throw Error();
      window.location.assign(url.href);
    } catch {
      setFailed(true);
      setBusy(false);
      active.current = null;
    } finally {
      clearTimeout(timer);
    }
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void start();
      }}
    >
      <button type="submit" disabled={busy}>
        Continue to sign in
      </button>
      {failed && <p role="alert">Sign-in could not start. Please try again.</p>}
    </form>
  );
}
