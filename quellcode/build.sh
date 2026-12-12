#!/bin/bash
# Baut docs/ (App in einer Datei inkl. PDF-Bibliothek, PWA-Dateien, lesbare Automations-Links)
set -e; cd "$(dirname "$0")"; mkdir -p docs
python3 - <<'PY'
s=open('src/app.html').read()
s=s.replace('/*__JSPDF__*/',open('src/jspdf.umd.min.js').read().replace('</script','<\\/script'))
s=s.replace('/*__AUTOTABLE__*/',open('src/jspdf.plugin.autotable.min.js').read().replace('</script','<\\/script'))
s=s.replace('/*__FONTS__*/',open('src/fonts.css').read())
open('docs/index.html','w').write(s)
PY
cp src/manifest.webmanifest src/sw.js src/icon-512.png docs/
for f in src/links/*.html; do n=$(basename "$f" .html); mkdir -p "docs/$n"; cp "$f" "docs/$n/index.html"; done
echo "OK -> docs/"
