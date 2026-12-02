#!/bin/bash
# Builds, signs (Developer ID) and notarizes the ResolveX Mac app as DMGs for
# Apple silicon and Intel. Needs, in your shell environment (never committed):
#   - a "Developer ID Application" certificate in your login keychain
#   - notarization credentials, either:
#       APPLE_API_KEY (path to AuthKey_XXXX.p8), APPLE_API_KEY_ID, APPLE_API_ISSUER
#     or
#       APPLE_ID, APPLE_APP_SPECIFIC_PASSWORD, APPLE_TEAM_ID
set -euo pipefail
cd "$(dirname "$0")/.."

if ! security find-identity -v -p codesigning | grep -q "Developer ID Application"; then
  echo "✗ No 'Developer ID Application' certificate found in your keychain."
  echo "  Create one at developer.apple.com → Certificates → Developer ID Application, then install it."
  exit 1
fi
if [[ -z "${APPLE_API_KEY:-}" && -z "${APPLE_ID:-}" ]]; then
  echo "✗ Notarization credentials missing. Set APPLE_API_KEY/APPLE_API_KEY_ID/APPLE_API_ISSUER"
  echo "  or APPLE_ID/APPLE_APP_SPECIFIC_PASSWORD/APPLE_TEAM_ID in your shell first."
  exit 1
fi
: "${RESOLVEX_API_URL:=https://www.getresolvex.com}"
export RESOLVEX_API_URL

npm ci
npm run dist:mac
echo
echo "Built:"; ls -1 dist/*.dmg
for f in dist/*.dmg; do
  spctl -a -t open --context context:primary-signature -v "$f" && xcrun stapler validate "$f"
done
echo "✓ Signed and notarized. Upload the DMGs and set NEXT_PUBLIC_MAC_DOWNLOAD_URL."
