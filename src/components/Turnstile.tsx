import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

type WidgetSize = "compact" | "flexible";
type WidgetOptions = {
  sitekey: string;
  action: string;
  theme: "dark";
  size: WidgetSize;
  retry: "never";
  "refresh-expired": "auto";
  "refresh-timeout": "manual";
  "response-field": false;
  callback(token: string): void;
  "error-callback"(): boolean;
  "expired-callback"(): void;
  "timeout-callback"(): void;
  "unsupported-callback"(): void;
  "before-interactive-callback"(): void;
  "after-interactive-callback"(): void;
};
type TurnstileApi = {
  render(container: HTMLElement, options: WidgetOptions): string | undefined;
  remove(widgetId: string): void;
};

declare global { interface Window { turnstile?: TurnstileApi } }

const SCRIPT_ID = "portfolio-turnstile-script";
const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const LOAD_TIMEOUT_MS = 15_000;
const VERIFY_TIMEOUT_MS = 45_000;
let scriptPromise: Promise<TurnstileApi> | null = null;

/** Shared across mounts. The official script is loaded directly, never proxied. */
function loadTurnstile(): Promise<TurnstileApi> {
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise<TurnstileApi>((resolve, reject) => {
    let settled = false;
    let script: HTMLScriptElement | null = null;
    const cleanup = () => {
      clearTimeout(timer);
      script?.removeEventListener("load", ready);
      script?.removeEventListener("error", failed);
    };
    const finish = (api?: TurnstileApi) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (api) resolve(api);
      else reject(new Error("Verification could not load."));
    };
    const ready = () => {
      const api = window.turnstile;
      // The script's load event already confirms readiness. Calling
      // turnstile.ready() here is incompatible with async/defer script loading.
      finish(api && typeof api.render === "function" && typeof api.remove === "function" ? api : undefined);
    };
    const failed = () => {
      // A definitely failed script can be fetched again on an explicit retry.
      if (script?.dataset.portfolioTurnstile === "true") script.remove();
      finish();
    };
    // Keep a slow script in place on timeout: a retry can attach to the same load
    // rather than injecting a second copy while the first request is still pending.
    const timer = setTimeout(() => finish(), LOAD_TIMEOUT_MS);
    if (window.turnstile) { ready(); return; }
    const existing = document.getElementById(SCRIPT_ID);
    if (existing && (!(existing instanceof HTMLScriptElement) || existing.src !== SCRIPT_URL)) { finish(); return; }
    script = existing as HTMLScriptElement | null;
    const needsAppend = !script;
    if (!script) {
      script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src = SCRIPT_URL;
      script.async = true;
      script.defer = true;
      script.dataset.portfolioTurnstile = "true";
      const nonce = document.querySelector<HTMLScriptElement>("script[nonce]")?.nonce;
      if (nonce) script.nonce = nonce;
    }
    script.addEventListener("load", ready);
    script.addEventListener("error", failed);
    if (needsAppend) document.head.appendChild(script);
  }).catch(error => { scriptPromise = null; throw error; });
  return scriptPromise;
}

export type TurnstileHandle = { reset(): void };
type Props = { onToken(token: string | null): void; disabled?: boolean };
type Phase = "loading" | "verifying" | "interactive" | "verified" | "error";

/** Removing and re-rendering on reset also invalidates late callbacks from old widgets. */
const Turnstile = forwardRef<TurnstileHandle, Props>(function Turnstile({ onToken, disabled = false }, ref) {
  const sitekey = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined)?.trim() ?? "";
  const container = useRef<HTMLDivElement>(null);
  const onTokenRef = useRef(onToken);
  onTokenRef.current = onToken;
  const apiRef = useRef<TurnstileApi | null>(null);
  const widgetId = useRef<string | null>(null);
  const generation = useRef(0);
  const watchdog = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tokenReady = useRef(false);
  const [size, setSize] = useState<WidgetSize | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [phase, setPhase] = useState<Phase>(sitekey ? "loading" : "error");
  const [message, setMessage] = useState(sitekey ? "Loading security verification…" : "Security verification is unavailable. Please try again later or use the email link in Contact.");

  function clearWatchdog() {
    if (watchdog.current !== null) clearTimeout(watchdog.current);
    watchdog.current = null;
  }

  function reset() {
    generation.current++;
    clearWatchdog();
    tokenReady.current = false;
    onTokenRef.current(null);
    if (widgetId.current !== null) {
      try { apiRef.current?.remove(widgetId.current); } catch { /* Already removed. */ }
      widgetId.current = null;
    }
    setPhase(sitekey ? "loading" : "error");
    setMessage(sitekey ? "Loading a new verification…" : "Security verification is unavailable. Please try again later or use the email link in Contact.");
    setAttempt(value => value + 1);
  }
  useImperativeHandle(ref, () => ({ reset }));

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const measure = () => setSize(element.clientWidth < 300 ? "compact" : "flexible");
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = container.current;
    if (!element || !sitekey || !size) return;
    let active = true;
    let ownWidgetId: string | null = null;
    const currentGeneration = ++generation.current;
    const current = () => active && generation.current === currentGeneration;
    const fail = (text: string) => {
      if (!current()) return;
      clearWatchdog();
      tokenReady.current = false;
      onTokenRef.current(null);
      setPhase("error");
      setMessage(text);
    };
    const watch = () => {
      clearWatchdog();
      watchdog.current = setTimeout(() => {
        if (!tokenReady.current) fail("Verification is taking too long. Check your connection and retry.");
      }, VERIFY_TIMEOUT_MS);
    };
    onTokenRef.current(null);
    tokenReady.current = false;
    setPhase("loading");
    setMessage("Loading security verification…");
    loadTurnstile().then(api => {
      if (!current()) return;
      apiRef.current = api;
      setPhase("verifying");
      setMessage("Please complete the security verification below.");
      watch();
      const id = api.render(element, {
        sitekey,
        action: "portfolio_feedback",
        theme: "dark",
        size,
        retry: "never",
        "refresh-expired": "auto",
        "refresh-timeout": "manual",
        "response-field": false,
        callback(token) {
          if (!current()) return;
          if (typeof token !== "string" || !token.trim() || token.length > 2048) { fail("Verification did not complete. Please retry."); return; }
          clearWatchdog();
          tokenReady.current = true;
          onTokenRef.current(token);
          setPhase("verified");
          setMessage("Security verification complete.");
        },
        "error-callback"() { fail("Verification could not complete. Check your connection or browser settings and retry."); return true; },
        "expired-callback"() {
          if (!current()) return;
          onTokenRef.current(null);
          tokenReady.current = false;
          setPhase("verifying");
          setMessage("Verification expired. Checking again…");
          watch();
        },
        "timeout-callback"() { fail("Verification timed out. Please retry the security check."); },
        "unsupported-callback"() { fail("This browser cannot complete verification. Please try a current browser."); },
        "before-interactive-callback"() {
          if (!current()) return;
          clearWatchdog();
          setPhase("interactive");
          setMessage("Please complete the security verification below.");
        },
        "after-interactive-callback"() {
          if (!current() || tokenReady.current) return;
          setPhase("verifying");
          watch();
        },
      });
      if (typeof id !== "string") { fail("Verification could not start. Please retry."); return; }
      ownWidgetId = id;
      widgetId.current = id;
    }).catch(() => fail("Security verification could not load. Check your connection or browser settings and retry."));
    return () => {
      active = false;
      if (generation.current === currentGeneration) generation.current++;
      clearWatchdog();
      if (ownWidgetId !== null) {
        try { apiRef.current?.remove(ownWidgetId); } catch { /* Widget may have been reset already. */ }
        if (widgetId.current === ownWidgetId) widgetId.current = null;
      }
    };
  }, [sitekey, size, attempt]);

  return (
    <div className="rounded border border-gold/20 bg-navy-deep/40 p-3">
      <div ref={container} style={{ width: "100%", minHeight: size === "compact" ? 140 : 65 }} />
      <div className="mt-2 flex items-center justify-between gap-3 flex-wrap">
        <p id="feedback-verification-status" role="status" aria-live="polite" className={`text-xs ${phase === "error" ? "text-red-400" : "text-ink-soft"}`}>{message}</p>
        {sitekey && phase !== "verified" && <button type="button" onClick={reset} disabled={disabled || phase === "loading"}
          className="text-[11px] text-gold-soft hover:text-gold disabled:opacity-50">Retry verification</button>}
      </div>
    </div>
  );
});

export default Turnstile;
