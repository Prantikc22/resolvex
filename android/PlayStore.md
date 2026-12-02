# ResolveX — Google Play listing

- **App name** (30): ResolveX: Notes, Memory, Tasks
- **Short description** (80): Record meetings, ask your memory, and get follow-ups done — one memory everywhere.
- **Package**: com.resolutex.resolvex · **Category**: Productivity · **Contact**: hello@resolutex.com
- **Privacy policy**: https://www.getresolvex.com/privacy

## Full description (4000)
Use the same description as the App Store listing in `ios/AppStore.md` (it's platform-neutral).

## Data safety form
- Data collected: Email address; Audio (voice or sound recordings); Other user-generated content (notes, transcripts, tasks); User IDs.
- Purpose: App functionality. Not shared with third parties for advertising. Not used for tracking.
- Encrypted in transit: Yes. Users can request deletion: Yes (in the app: Settings → Delete account, or on the web).

## App access (for review)
Provide the same reviewer demo account as for Apple. Sign-in happens on the ResolveX website inside the app.

## Release
1. `cd android && ./scripts/make-upload-key.sh` (once) — prints your upload key SHA-256.
2. `JAVA_HOME=/opt/homebrew/opt/openjdk@21 ./gradlew bundleRelease` → `app/build/outputs/bundle/release/app-release.aab`.
3. Play Console → create app → upload the AAB to Internal testing first.
4. Play Console → App integrity → copy the **App signing key** SHA-256. Set
   `ANDROID_SHA256_CERT_FINGERPRINTS=<app signing SHA-256>,<upload SHA-256>` in Vercel, redeploy, and check
   `https://www.getresolvex.com/.well-known/assetlinks.json`. Without it the app still works but shows a small browser bar.
5. Screenshots: phone screenshots of Today, Record, a meeting's notes, Ask with a cited answer and a plan awaiting approval.
