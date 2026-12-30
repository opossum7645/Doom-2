#!/usr/bin/env bash
# Crea l'app Android (consegna/dodici-soli.apk) dal gioco compilato, senza Android Studio.
# Servono: apt-get install aapt apksigner zipalign dalvik-exchange libandroid-23-java
# La chiave di firma NON va mai nel repository. Senza la stessa chiave non si può aggiornare un'app già installata:
#   CHIAVE=percorso/dodici-soli.jks PASSWORD_CHIAVE=... tools/apk.sh
set -euo pipefail
cd "$(dirname "$0")/.."
: "${CHIAVE:?indica il file della chiave}" "${PASSWORD_CHIAVE:?indica la password della chiave}"; export PASSWORD_CHIAVE
SDK=${SDK_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}; V=$(node -p "require('./package.json').version"); IFS=. read -r A B C <<< "$V"; CODE=$((A * 10000 + B * 100 + C))
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; mkdir -p "$T/classi" "$T/stub" "$T/assets" consegna
npm run build >/dev/null; cp -r dist "$T/assets/gioco"; rm -f "$T/assets/gioco/sw.js"
javac -nowarn --release 8 -cp "$SDK" -d "$T/stub" $(find android/stubs -name '*.java') 2>/dev/null
javac -nowarn -Xlint:-options --release 8 -encoding UTF-8 -cp "$SDK:$T/stub" -d "$T/classi" $(find android/src -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output="$T/classes.dex" "$T/classi" 2>/dev/null
aapt package -f -M android/AndroidManifest.xml -S android/res -A "$T/assets" -I "$SDK" --version-name "$V" --version-code "$CODE" -F "$T/base.apk" >/dev/null
(cd "$T" && zip -qX base.apk classes.dex)
zipalign -f -p 4 "$T/base.apk" "$T/pronta.apk"
apksigner sign --ks "$CHIAVE" --ks-pass env:PASSWORD_CHIAVE --out consegna/dodici-soli.apk "$T/pronta.apk"
rm -f consegna/dodici-soli.apk.idsig; apksigner verify --min-sdk-version 24 consegna/dodici-soli.apk && echo "Pronta: consegna/dodici-soli.apk ($V, codice $CODE)"
