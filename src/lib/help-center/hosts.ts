/** Hosts that serve the ResolveX app itself rather than a customer help center. */
export const PLATFORM_HOSTS = new Set([
  "getresolvex.com",
  "www.getresolvex.com",
  "resolvex-azure.vercel.app",
  "localhost",
  "127.0.0.1",
  "::1",
]);

export function normalizeHost(value: string) {
  return value.trim().toLowerCase().replace(/\.$/, "").split(":")[0];
}

export function isPlatformHost(host: string) {
  const hostname = normalizeHost(host);
  return (
    !hostname ||
    PLATFORM_HOSTS.has(hostname) ||
    hostname.endsWith(".vercel.app")
  );
}
