# ResolveX installer downloads

DNS stays on Namecheap BasicDNS. The only additional Namecheap record is:

| Type | Host | Target | TTL |
| --- | --- | --- | --- |
| CNAME | downloads | c7076a69afe463bb.vercel-dns-017.com. | Automatic |

Vercel's `resolvex` project owns `downloads.getresolvex.com` and provides HTTPS.
The host-specific redirects in `next.config.ts` send the three installer URLs to
`https://resolvex-downloads.getresolvex.workers.dev`. Cloudflare streams the files
from the `resolvex-downloads` R2 bucket; installer bytes do not pass through Vercel.
The downloads subdomain's root redirects to the website's `/download` page.

Production Vercel environment variables:

```text
NEXT_PUBLIC_MAC_DOWNLOAD_URL=https://downloads.getresolvex.com/ResolveX-AppleSilicon.dmg
NEXT_PUBLIC_MAC_INTEL_DOWNLOAD_URL=https://downloads.getresolvex.com/ResolveX-Intel.dmg
NEXT_PUBLIC_WINDOWS_DOWNLOAD_URL=https://downloads.getresolvex.com/ResolveX-Setup.exe
```

Redeploy the website after changing these build-time environment variables.

## Updating installers

Upload the signed release artifacts to R2 with the same three object names shown
above. The bucket is in the Cloudflare account that owns the Worker (not the
default Wrangler login on this machine), so sign Wrangler in to that account first:

```sh
npx wrangler r2 object put resolvex-downloads/ResolveX-AppleSilicon.dmg --remote --file <path> --content-type application/x-apple-diskimage
```

Also publish the same files as the latest GitHub release (`desktop-vX.Y.Z`) for
the open-source repo. Verify their SHA-256 checksums against the release before uploading. The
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
