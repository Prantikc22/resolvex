// All configuration comes from environment variables (see .env.example).
const env = (name, fallback) => {
  const value = process.env[name];
  return value === undefined || value === "" ? fallback : value;
};

export const config = {
  port: Number(env("PORT", 8787)),
  dataDir: env("DATA_DIR", "./data"),
  /** Protects the web UI with HTTP basic auth. Required unless you bind to localhost only. */
  password: env("ADMIN_PASSWORD", ""),
  imap: {
    host: env("IMAP_HOST", "imap.gmail.com"),
    port: Number(env("IMAP_PORT", 993)),
    secure: env("IMAP_SECURE", "true") !== "false",
    user: env("IMAP_USER", ""),
    pass: env("IMAP_PASSWORD", ""),
    inbox: env("IMAP_INBOX", "INBOX"),
    sent: env("IMAP_SENT", ""),
    drafts: env("IMAP_DRAFTS", ""),
  },
  ai: {
    baseUrl: env("AI_BASE_URL", "https://openrouter.ai/api/v1").replace(/\/$/, ""),
    apiKey: env("AI_API_KEY", ""),
    model: env("AI_MODEL", "deepseek/deepseek-v4.1-flash"),
    draftModel: env("AI_DRAFT_MODEL", env("AI_MODEL", "deepseek/deepseek-v4.1-flash")),
  },
  scan: {
    days: Number(env("SCAN_DAYS", 14)),
    maxMessages: Number(env("SCAN_MAX_MESSAGES", 300)),
    everyHours: Number(env("SCAN_EVERY_HOURS", 12)),
    waitingAfterHours: Number(env("WAITING_AFTER_HOURS", 48)),
  },
  you: { name: env("YOUR_NAME", "") },
};

export function checkConfig() {
  const missing = [];
  if (!config.imap.user) missing.push("IMAP_USER");
  if (!config.imap.pass) missing.push("IMAP_PASSWORD");
  if (!config.ai.apiKey && !/localhost|127\.0\.0\.1|ollama/.test(config.ai.baseUrl)) missing.push("AI_API_KEY");
  return missing;
}
