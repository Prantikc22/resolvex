import assert from "node:assert/strict";
import { test } from "node:test";
import vm from "node:vm";
import { PRIVACY_MAX_AGE, privacyCookie, productAnalyticsAllowed, readPrivacyChoice } from "../src/lib/privacy";
import { isPublicWebsitePath, WEBSITE_ANALYTICS_BOOTSTRAP } from "../src/lib/website-analytics";

test("browsers cannot record optional analytics before choosing or after refusing", () => {
  for (const cookies of [null, "sb-session=existing", "rx_privacy=v1.essential", "rx_privacy=v0.analytics", "rx_privacy=v1.analytics%00", "rx_privacy=v1.analytics; rx_privacy=v1.essential"]) {
    assert.equal(productAnalyticsAllowed(cookies, null), false);
  }
});

test("only an explicit current opt-in allows browser analytics", () => {
  assert.equal(readPrivacyChoice("sb-session=existing; rx_privacy=v1.analytics"), "analytics");
  assert.equal(productAnalyticsAllowed("sb-session=existing; rx_privacy=v1.analytics", null), true);
  assert.equal(readPrivacyChoice("rx_privacy=v1.essential"), "essential");
  assert.equal(readPrivacyChoice("rx_privacy_other=v1.analytics"), null);
  assert.equal(productAnalyticsAllowed("rx_privacy=v1.essential", null), false);
});

test("native authentication retains its existing policy and cannot override an explicit refusal", () => {
  assert.equal(productAnalyticsAllowed(null, "Bearer rxd_native-device"), true);
  assert.equal(productAnalyticsAllowed(null, "Bearer"), false);
  assert.equal(productAnalyticsAllowed("rx_privacy=v1.essential", "Bearer rxd_native-device"), false);
  assert.equal(productAnalyticsAllowed("rx_privacy=invalid", "Bearer rxd_native-device"), false);
});

test("the preference is host-only, lasts 180 days, and uses Secure on HTTPS", () => {
  assert.equal(PRIVACY_MAX_AGE, 180 * 24 * 60 * 60);
  const https = privacyCookie("essential", true);
  assert.equal(https, "rx_privacy=v1.essential; Path=/; Max-Age=15552000; SameSite=Lax; Secure");
  assert.equal(https.includes("Domain="), false);
  assert.equal(privacyCookie("analytics", false).includes("Secure"), false);
});

function analyticsBrowser(pathname = "/download", cookies = "") {
  const jar = new Map(cookies.split("; ").filter(Boolean).map(part => part.split("=") as [string, string]));
  const scripts: { id: string; src: string; async: boolean }[] = [];
  const listeners = new Map<string, (event: unknown) => void>();
  let historyCalls = 0;
  let reloads = 0;
  const document = {
    get cookie() { return [...jar].map(([name, value]) => `${name}=${value}`).join("; "); },
    set cookie(value: string) {
      const [name, content] = value.split(";")[0].split("=");
      if (value.includes("Max-Age=0")) jar.delete(name);
      else jar.set(name, content);
    },
    getElementById(id: string) { return scripts.find(script => script.id === id); },
    createElement() { return { id: "", src: "", async: false }; },
    head: { appendChild(script: (typeof scripts)[number]) { scripts.push(script); } },
    addEventListener(event: string, listener: (event: unknown) => void) { listeners.set(event, listener); },
  };
  const browser = {
    location: { pathname, hostname: "www.getresolvex.com", origin: "https://www.getresolvex.com", href: `https://www.getresolvex.com${pathname}`, assign: (url: string) => { navigation = url; }, replace: (url: string) => { navigation = url; }, reload: () => { reloads++; } },
    history: { pushState: (_state: unknown, _title: string, _url?: string) => { historyCalls++; }, replaceState: (_state: unknown, _title: string, _url?: string) => { historyCalls++; } },
    addEventListener(event: string, listener: (event: unknown) => void) { listeners.set(`window:${event}`, listener); },
    dataLayer: [] as unknown[],
    clarity: undefined as undefined | (((...args: unknown[]) => void) & { q?: unknown[] }),
    rxInitWebsiteAnalytics: undefined as undefined | (() => void),
    rxWebsiteAnalytics: undefined as Window["rxWebsiteAnalytics"],
  };
  let navigation: string | null = null;
  vm.runInNewContext(WEBSITE_ANALYTICS_BOOTSTRAP, { window: browser, document, URL, Date });
  const commands = () => browser.dataLayer.filter((item): item is ArrayLike<unknown> => typeof item === "object" && item !== null && "0" in item && "length" in item).map(item => Array.from(item));
  return { browser, jar, scripts, commands, listeners, navigation: () => navigation, historyCalls: () => historyCalls, reloads: () => reloads };
}

test("Google and Clarity load immediately with storage denied before any visitor choice", () => {
  const f = analyticsBrowser();
  assert.deepEqual(f.scripts.map(script => script.src), [
    "https://www.googletagmanager.com/gtm.js?id=GTM-K78HH5FR",
    "https://www.clarity.ms/tag/zn9365snka",
  ]);
  assert.ok(f.scripts.every(script => script.async));
  const defaults = f.commands().find(command => command[0] === "consent" && command[1] === "default");
  assert.ok(defaults);
  const state = defaults[2] as Record<string, string>;
  assert.equal(state.analytics_storage, "denied");
  assert.equal(state.ad_storage, "denied");
  assert.equal(state.ad_user_data, "denied");
  assert.equal(state.ad_personalization, "denied");
  const clarity = Array.from(f.browser.clarity?.q?.[0] as ArrayLike<unknown>);
  assert.equal(clarity[0], "consentv2");
  assert.equal((clarity[1] as Record<string, string>).analytics_Storage, "denied");
  f.browser.rxInitWebsiteAnalytics?.();
  assert.equal(f.scripts.length, 2, "hydration must not inject duplicate tags");
});

test("stored consent grants analytics storage; withdrawal clears analytics cookies but preserves login", () => {
  const f = analyticsBrowser("/", "rx_privacy=v1.analytics; sb-session=keep; _ga=old; _ga_FWSW3PGLG0=old; _clck=old; _clsk=old");
  const defaults = f.commands().find(command => command[0] === "consent" && command[1] === "default");
  assert.equal((defaults?.[2] as Record<string, string>).analytics_storage, "granted");
  f.browser.rxWebsiteAnalytics?.updateConsent(false);
  assert.equal(f.jar.has("_ga"), false);
  assert.equal(f.jar.has("_ga_FWSW3PGLG0"), false);
  assert.equal(f.jar.has("_clck"), false);
  assert.equal(f.jar.has("_clsk"), false);
  assert.equal(f.jar.get("sb-session"), "keep");
  assert.equal(f.jar.get("rx_privacy"), "v1.analytics", "SDK cleanup must not overwrite the preference cookie");
  const update = f.commands().find(command => command[0] === "consent" && command[1] === "update");
  assert.equal((update?.[2] as Record<string, string>).analytics_storage, "denied");
  assert.equal((update?.[2] as Record<string, string>).ad_storage, "denied");
  assert.equal(f.browser.rxWebsiteAnalytics?.active, true, "cookieless traffic measurement continues");
});

test("neither tag loads on sign-in, onboarding, private workspace or API paths", () => {
  for (const path of ["/login", "/signup", "/onboarding", "/app", "/app/memory/private-id", "/link", "/auth/callback", "/api/me"]) {
    assert.equal(isPublicWebsitePath(path), false);
    assert.equal(analyticsBrowser(path, "rx_privacy=v1.analytics").scripts.length, 0);
  }
  for (const path of ["/", "/download", "/privacy", "/features/ai-memory", "/tools/typing-speed-test"]) assert.equal(isPublicWebsitePath(path), true);
});

test("navigation to private pages stops tracking and uses a fresh document", () => {
  const f = analyticsBrowser();
  let prevented = false;
  const anchor = { href: "https://www.getresolvex.com/signup", target: "", hasAttribute: () => false };
  f.listeners.get("click")?.({
    button: 0, target: { closest: () => anchor },
    preventDefault: () => { prevented = true; }, stopPropagation: () => {},
  });
  assert.equal(prevented, true);
  assert.equal(f.navigation(), anchor.href);
  assert.equal(f.browser.rxWebsiteAnalytics?.active, false);
  assert.equal((f.browser as unknown as Record<string, unknown>)["ga-disable-G-FWSW3PGLG0"], true);
});

test("programmatic and back/forward navigation cannot leak private page views", () => {
  const f = analyticsBrowser();
  f.browser.history.pushState({}, "", "/pricing");
  assert.equal(f.historyCalls(), 1, "public-page navigation stays client-side");
  f.browser.history.pushState({}, "", "/app/memory/private-id");
  assert.equal(f.historyCalls(), 1, "private path is never sent through SDK history hooks");
  assert.equal(f.navigation(), "https://www.getresolvex.com/app/memory/private-id");
  assert.equal(f.browser.rxWebsiteAnalytics?.active, false);

  const back = analyticsBrowser();
  back.browser.location.pathname = "/app";
  let stopped = false;
  back.listeners.get("window:popstate")?.({ stopImmediatePropagation: () => { stopped = true; } });
  assert.equal(stopped, true);
  assert.equal(back.reloads(), 1);
  assert.equal(back.browser.rxWebsiteAnalytics?.active, false);
});
