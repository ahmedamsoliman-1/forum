#!/usr/bin/env bash
#
# Create the Forum One release keystore and print the values for GitHub.
#
#   ./scripts/make-release-keystore.sh
#
# keytool asks for two passwords (they must match for PKCS12) and your name.
# Everything else is filled in. At the end you get:
#   - android/forum-release.keystore  (KEEP FOREVER, never commit)
#   - the base64 blob for FORUM_ANDROID_KEYSTORE_BASE64
#   - the values for FORUM_KEY_ALIAS / FORUM_STORE_PASSWORD / FORUM_KEY_PASSWORD
#
set -euo pipefail

cd "$(dirname "$0")/.."

KEYTOOL="${KEYTOOL:-keytool}"
if ! command -v "$KEYTOOL" >/dev/null 2>&1; then
  for candidate in \
    /opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home/bin/keytool \
    "/Applications/Android Studio.app/Contents/jbr/Contents/Home/bin/keytool"; do
    if [ -x "$candidate" ]; then KEYTOOL="$candidate"; break; fi
  done
fi
command -v "$KEYTOOL" >/dev/null 2>&1 || { echo "keytool not found (install JDK 17 or set KEYTOOL=)"; exit 1; }

OUT="android/forum-release.keystore"
ALIAS="forum-one"

if [ -f "$OUT" ]; then
  echo "!! $OUT already exists — move it away first, this will not overwrite your key." >&2
  exit 1
fi

"$KEYTOOL" -genkeypair -v \
  -keystore "$OUT" \
  -alias "$ALIAS" \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -storetype PKCS12

chmod 600 "$OUT"

echo
echo "Keystore created: $OUT"
echo
echo "Now add these to GitHub → Settings → Environments → mobile-release:"
echo
echo "  FORUM_ANDROID_KEYSTORE_BASE64 = (the blob below)"
echo "  FORUM_KEY_ALIAS               = $ALIAS"
echo "  FORUM_STORE_PASSWORD          = the password you entered"
echo "  FORUM_KEY_PASSWORD            = the same password"
echo
echo "----------------------------- base64 blob -----------------------------"
# GNU base64 takes -w 0; macOS/BSD base64 takes -i <file>.
if echo | base64 -w 0 >/dev/null 2>&1; then
  base64 -w 0 "$OUT"
else
  base64 -i "$OUT"
fi
echo
echo "----------------------------------------------------------------------"
echo
echo "Back up $OUT and the password somewhere safe (password manager)."
echo "If you lose them, existing users can never upgrade the app."
