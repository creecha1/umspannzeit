# Tests (Playwright)

Voraussetzung: Node.js + Playwright mit Chromium. Zuerst die App bauen (`bash build.sh` → `docs/`) und lokal ausliefern:

    cd docs && python3 -m http.server 8766      # shots.js erwartet Port 8765

| Datei | Zweck |
|---|---|
| `sim.js <seed>` | Langzeit-Simulation: 126 Tage (Dez–Apr, Jahreswechsel, Zeitumstellung) mit Zufallsszenarien, Invarianten-Prüfung, PDF/CSV, Backup-Rundreise. Ergebnis `sim_result_<seed>.json`, Log `sim_log_<seed>.txt` |
| `multi.js` | Mehrere Standorte pro Tag (Knopf + GPS), Bearbeiten, Statistik, PDF/CSV |
| `stress.js` | ~3 Jahre Daten: Speicher, Renderzeit, PDF |
| `t21.js` | Kompletter Arbeitstag |
| `import_test.js` | Ziel-Import aus Text, CSV, Tabulator, Namensliste |
| `intro.js`, `we.js`, `imp.js`, `vac.js` | Willkommensseite, Wochenend-Sperre, Impressum, Urlaubsmodus |
| `shots.js` | Screenshots fürs Handbuch (`../handbuch/img/`) |
| `pdf.js` | HTML → PDF (Handbuch/Kurzvorstellung), siehe PROJEKTSTAND.md |
- `kalender.js`: Screenshots Kalender, „Was steht an?“, Zusatzfunktionen (Dezember 2026 mit Feiertagen/Urlaub)
- `nachweis_pdf.js`: Beispiel-Nachweis (PDF) mit Zweck, mehreren Standorten und Feiertag
- `vacs.js`: mehrere Urlaube (Umstellung vom alten Format, Überschneidung, Beenden, Sperre der Automatik, Kalender)
- `priv.js`: Feierabend mit Privatfahrt (vorher, vergessen, „Schon zuhause?“, spätere Ankunft bucht nichts, CSV)
- `simple.js`: Einfach-Modus (nur Beginn/Ende per Knopf, Automationen ignoriert, PDF/CSV ohne Einsatzort, Ausschalten stellt alles wieder her)
