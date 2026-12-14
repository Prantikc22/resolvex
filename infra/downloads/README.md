# ResolveX installer downloads

DNS stays on Namecheap BasicDNS. The only additional Namecheap record is:

| Type | Host | Target | TTL |
| --- | --- | --- | --- |
| CNAME | downloads | c7076a69afe463bb.vercel-dns-017.com. | Automatic |

Vercel's `resolvex` project owns `downloads.getresolvex.com` and provides HTTPS.
The host-specific redirects in `next.config.ts` send the three installer URLs to
the latest GitHub release (`releases/latest/download/<file>`); installer bytes do
not pass through Vercel. The Cloudflare Worker and R2 bucket below are the older
setup and are no longer in the download path.
The downloads subdomain's root redirects to the website's `/download` page.

Production Vercel environment variables:

```text
NEXT_PUBLIC_MAC_DOWNLOAD_URL=https://downloads.getresolvex.com/ResolveX-AppleSilicon.dmg
NEXT_PUBLIC_MAC_INTEL_DOWNLOAD_URL=https://downloads.getresolvex.com/ResolveX-Intel.dmg
NEXT_PUBLIC_WINDOWS_DOWNLOAD_URL=https://downloads.getresolvex.com/ResolveX-Setup.exe
```

Redeploy the website after changing these build-time environment variables.

## Updating installers

Publish a GitHub release on Prantikc22/resolvex marked latest, with assets named
exactly `ResolveX-AppleSilicon.dmg`, `ResolveX-Intel.dmg` and `ResolveX-Setup.exe`
(plus `SHA256SUMS.txt`). Downloads switch to it at once.

Older R2 setup:

Upload the signed release artifacts to R2 with the same three object names shown
above. Verify their SHA-256 checksums against the release before uploading. The
download handler supports HEAD, conditional GET, and single byte ranges for
resuming downloads. Responses can be cached for five minutes after an update.
The public handler rejects uploads and serves only these three named objects.

The deployed Worker source is `worker.mjs`, with an R2 binding named `DOWNLOADS`.
To deploy it later with an authenticated Cloudflare CLI:

```sh
npx wrangler deploy --config infra/downloads/wrangler.jsonc
```

Run handler checks with `node --test infra/downloads/worker.test.mjs`.

## Free allowances

The Worker uses the Free plan (100,000 requests per day shared across the account).
R2 Standard includes 10 GB-month storage, one million Class A operations and ten
million Class B operations monthly, shared with the account's other buckets.
R2 download bandwidth is free; storage and operations above its allowances are
billed. A GET uses a metadata read and an object read; a HEAD uses a metadata read.
See the current Cloudflare Workers limits and R2 pricing before increasing usage.
