/** Public source repositories (AGPL-3.0). */
const REPO = "https://github.com/Prantikc22/resolvex";

export const OPEN_SOURCE = {
  app: REPO,
  selfHosting: `${REPO}/blob/main/docs/SELF_HOSTING.md`,
  inboxCloser: `${REPO}/tree/main/open-source/inbox-closer`,
} as const;
