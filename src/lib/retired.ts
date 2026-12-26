/**
 * Pages of ResolveX 1.x, a customer-support product that no longer exists.
 * They answer 410 Gone (not a redirect) so search engines and AI assistants
 * drop them and stop describing ResolveX as support software.
 */
const FEATURES = ["ai-customer-service-agent", "ai-chatbot-for-website", "ai-phone-agent", "ai-receptionist", "ai-voice-agent-for-website", "ai-sales-agent", "ai-employees", "shared-inbox", "help-center-software", "sales-crm", "customer-service-automation", "live-chat-software"];
const COMPETITORS = ["intercom", "zendesk", "freshdesk", "gorgias", "help-scout", "front", "zoho-desk", "hubspot-service-hub", "kustomer", "gladly", "reamaze", "tidio", "livechat", "crisp", "tawk-to", "chatwoot", "ada", "intercom-fin", "drift", "hubspot-crm", "pipedrive", "zoho-crm", "close", "freshsales", "retell-ai", "vapi", "bland-ai", "synthflow"];
const PAGES = new Set([...FEATURES.map((s) => `/features/${s}`), ...COMPETITORS.flatMap((s) => [`/compare/${s}`, `/alternatives/${s}`]), "/dictation/zendesk", "/dictation/intercom", "/status", "/resources", "/demo", "/hc-domain"]);
const TREES = ["/use-cases", "/blog", "/help", "/support", "/widget"];

export function isRetired(pathname: string) {
  const path = pathname.replace(/\/+$/, "") || "/";
  return PAGES.has(path) || TREES.some((t) => path === t || path.startsWith(`${t}/`));
}

export const RETIRED_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>This page is gone | ResolveX</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;font:18px/1.6 system-ui,sans-serif;color:#0b1220}main{max-width:560px;padding:32px}h1{font-size:44px;line-height:1.05;letter-spacing:-.04em;margin:0 0 16px}a{display:inline-block;margin-top:12px;padding:14px 26px;border-radius:99px;background:#1d6bff;color:#fff;text-decoration:none}</style></head><body><main><h1>This page is gone.</h1><p>It described an older product. ResolveX is now an AI second brain for work: it writes what you say, remembers your meetings and finds the replies you owe.</p><a href="/">See what ResolveX does</a></main></body></html>`;
