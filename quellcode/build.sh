#!/bin/bash
# Baut docs/index.html (eine Datei, inkl. PDF-Bibliothek) + PWA-Dateien
set -e; cd "$(dirname "$0")"; mkdir -p docs
python3 - <<'PY'
s=open('src/app.html').read()
s=s.replace('/*__JSPDF__*/',open('src/jspdf.umd.min.js').read().replace('</script','<\\/script'))
s=s.replace('/*__AUTOTABLE__*/',open('src/jspdf.plugin.autotable.min.js').read().replace('</script','<\\/script'))
open('docs/index.html','w').write(s)
PY
cp src/manifest.webmanifest src/sw.js src/icon-512.png docs/
echo "OK -> docs/"
