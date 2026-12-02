#!/bin/bash
# Creates your Google Play *upload* key (once) and android/keystore.properties.
# Keep the .jks file and its password safe and out of git — you need them for every update.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${JAVA_HOME:=/opt/homebrew/opt/openjdk@21}"
KEYTOOL="$JAVA_HOME/bin/keytool"
if [[ -f resolvex-upload.jks ]]; then echo "resolvex-upload.jks already exists."; exit 1; fi
read -r -s -p "Choose a keystore password (min 6 chars): " PASS; echo
"$KEYTOOL" -genkeypair -v -keystore resolvex-upload.jks -alias upload -keyalg RSA -keysize 4096 -validity 10000 \
  -storepass "$PASS" -keypass "$PASS" -dname "CN=Resolutex, O=Resolutex"
cat > keystore.properties <<PROPS
storeFile=resolvex-upload.jks
storePassword=$PASS
keyAlias=upload
keyPassword=$PASS
PROPS
echo; echo "Upload key SHA-256 (add to ANDROID_SHA256_CERT_FINGERPRINTS, together with the Play App Signing key from Play Console):"
"$KEYTOOL" -list -v -keystore resolvex-upload.jks -alias upload -storepass "$PASS" | grep "SHA256:" | sed 's/.*SHA256: //'
