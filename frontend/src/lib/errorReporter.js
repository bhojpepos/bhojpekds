// Error Center reporter (2026-12-23): KDS screen errors → billing /api/v1/app-errors → Super Admin → Error Center.
// Sent as text/plain no-cors (no CORS preflight needed); max 10 per screen session, same error once.
const BILLING = (process.env.REACT_APP_BILLING_URL || "https://billing.bhojpe.com").replace(/\/+$/, "");
const URL_ = `${BILLING}/api/v1/app-errors`;
const IGNORE = /ResizeObserver loop|^Script error\.?$|AbortError|chrome-extension:/i;
const seen = {};
let n = 0;

function outletInfo() {
  try {
    const j = JSON.parse(localStorage.getItem("bhojpe_kds_v1") || "null") || {};
    const outlet = j.paired?.branch_name || j.paired?.restaurant_name || j.paired?.name || j.station?.name || null;
    const chef = j.chef?.name || null;
    return { user: [chef, outlet].filter(Boolean).join(" · ") || null, tenant: j.paired?.tenant_id || null };
  } catch { return {}; }
}

export function reportError(title, stack, level = "error") {
  try {
    title = String(title || "").slice(0, 290);
    if (!title || IGNORE.test(title) || seen[title] || ++n > 10) return;
    seen[title] = 1;
    const info = outletInfo();
    const body = JSON.stringify({
      app: "kds", platform: window.kdsDesktop ? "desktop" : "web", level, title,
      stack: String(stack || "").slice(0, 6000), screen: window.location.pathname,
      tenant_id: info.tenant, user: info.user, device: navigator.userAgent.slice(0, 160),
    });
    fetch(URL_, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body, keepalive: true }).catch(() => {});
  } catch { /* never break the KDS */ }
}

export function startErrorReporter() {
  if (window.__bpErr) return;
  window.__bpErr = 1;
  window.addEventListener("error", (e) => {
    if (!e || (!e.error && !e.message)) return;
    reportError(e.error ? `${e.error.name}: ${e.error.message}` : e.message, e.error?.stack || `${e.filename}:${e.lineno}`);
  });
  window.addEventListener("unhandledrejection", (e) => {
    const r = e?.reason;
    if (!r || r.response || r.isAxiosError) return;
    reportError(r instanceof Error ? `${r.name}: ${r.message}` : String(r).slice(0, 200), r?.stack);
  });
}
