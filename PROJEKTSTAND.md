# Umspannzeit – Projektstand

Zum nahtlosen Weitermachen (auch in einem neuen Chat: „Lies PROJEKTSTAND.md im Repo creecha1/umspannzeit“).

## Überblick
- App: https://creecha1.github.io/umspannzeit/ (GitHub Pages aus dem Repo-Root)
- Ersteller: Florian Nachtigal, privat, nicht-kommerziell
- Einzeldatei-Web-App (Vanilla JS), läuft **in Safari** (nicht als Homescreen-Web-App, sonst getrennter Speicher)
- Daten nur lokal: `localStorage` `azuw.settings`, `azuw.entries`, `azuw.logo`
- Design „E“: hell, Navy `#0A2A5E` + Orange `#F08A00`, Schrift Plus Jakarta Sans (eingebettet)

## Aufbau
- `quellcode/app.html` – gesamter Quelltext
- `quellcode/build.sh` – baut `docs/index.html` (bettet jsPDF, autotable, Schrift ein) und die Link-Ordner; danach `index.html` + Ordner ins Repo-Root kopieren
- `quellcode/links/` – lesbare Automations-Links: `arbeitsbeginn-auto/`, `arbeitsbeginn-weg/`, `feierabend/`, `abfrage-morgens/`, `abfrage-nachmittags/`, `losfahren/` → `../?a=start|ende|check&src=…`
- `quellcode/handbuch/` – `handbuch.html` (22 S.), `pitch.html` (Kurzvorstellung), `img/`
- `quellcode/tests/` – Playwright-Tests, siehe README dort
- `.github/ISSUE_TEMPLATE/` – Feedback-/Testformulare; zusätzlich Google-Tabelle (Link in der App)

## App neu bauen (aus diesem Repo)
    mkdir -p build/src && cp -r quellcode/app.html quellcode/fonts.css quellcode/jspdf*.js quellcode/links manifest.webmanifest sw.js icon-512.png build/src/
    cp quellcode/build.sh build/ && bash build/build.sh
    cp build/docs/index.html . && cp -r build/docs/{arbeitsbeginn-auto,arbeitsbeginn-weg,feierabend,abfrage-morgens,abfrage-nachmittags,losfahren} . && rm -rf build
    # quellcode/app.html mitpflegen, dann committen + pushen → GitHub Pages aktualisiert sich
jsPDF 2.5.2 und jspdf-autotable 3.8.4 (MIT-Lizenz) liegen in `quellcode/`.

## PDFs erzeugen
Titelseite und Rest getrennt (Fußzeile ab Seite 2), dann zusammenfügen:

    node tests/pdf.js '[["…/handbuch.html","cover.pdf",{"pageRanges":"1"}],["…/handbuch.html","body.pdf",{"pageRanges":"2-","displayHeaderFooter":true,"headerTemplate":"<div></div>","footerTemplate":"<div style=\"font-size:8px;color:#8a97a5;width:100%;text-align:center\">Umspannzeit · Handbuch · Seite <span class=\"pageNumber\"></span></div>"}],["…/pitch.html","Umspannzeit_Kurzvorstellung.pdf",{}]]'
    pdfunite cover.pdf body.pdf Umspannzeit_Handbuch.pdf

## Funktionen (Stand 12/2026)
- Arbeitsbeginn per Automation (Auto-Bluetooth / Zuhause verlassen), Widget, Knopf oder Abfrage „Moin! Schon losgefahren?“
- Zielauswahl, Navigation (Apple/Google), Meldesystem-Erinnerung, Feierabend per Automation/„Schon zuhause?“, Zeit on top (1× pro Tag)
- Schutzregeln: Startfenster 04–11 Uhr, Wochenende aus, kurze Fahrten ohne Ziel verworfen, vergessener Feierabend wird nachgefragt
- Automations-Assistent mit Siri-Befehl (Text + „URLs öffnen“), Link, Manuell; Wochenend-Sperre im Befehl (Datum formatieren EEEE → beginnt mit S → stoppen)
- Erster Start: kurze Einführung in 3 Schritten (App, zwei Knöpfe reichen, Automatik als Empfehlung – kein Zwang); erneut über Einstellungen → Kurze Einführung. Dezenter 💡-Tipp auf Heute, mit ✕ dauerhaft weg (`S.autoNudgeOff`)
- Urlaubsmodus mit beliebig vielen Urlauben (`S.vacs=[{from,to}]`, altes `S.vac`/`S.vacLog` wird beim Start und beim Wiederherstellen umgestellt): kein Auto-Start, keine Abfragen, endet von selbst; Überschneidungen werden abgewiesen. Bewusst ohne iPhone-Fokus-Kopplung
- Optional (Einstellungen → Zusatzfunktionen): mehrere Standorte pro Tag (`e.stops=[{n,t,task}]`), Reiter „Standorte“ im Verlauf
- Zweck/Tätigkeit je Standort (`e.task` bzw. `stops[i].task`): Abfrage „Was steht an?“ nach der Zielwahl (Standards `S.tasks`: Stationskontrolle, Trenner-/Erderwartung, Sicherheitsbegehung + Freitext), Zeile auf Heute, im Bearbeiten-Dialog, Verlauf, Kalender, PDF, CSV; abschaltbar (`S.task`, `S.askTask`)
- Feiertage Schleswig-Holstein jedes Jahr automatisch berechnet (`easter(y)`, `holidaysOf(y)`, `holName(k)`): kein Auto-Start, keine Morgen-Abfrage, nicht als Urlaubs-Arbeitstag gezählt; Schalter `S.holidays`
- Verlauf mit Kalender (Monat, Stunden, Feiertage, Urlaub; Tag antippen → Details/Nachtragen), Liste und Standorte
- Feierabend mit Privatfahrt (`e.priv=1`): Arbeitsende = Beginn der Privatfahrt; spätere Ankunft zuhause bucht nichts; Korrektur im Feierabend-Fenster (Vorschlag: Uhrzeit der Meldesystem-Abmeldung) und bei „Schon zuhause?“; Verlauf/PDF/CSV zeigen es
- Einfach-Modus (`S.simple`, Einstellungen ganz oben): ▶ Arbeitsbeginn / ■ Arbeitsende mit Standort und Aufgabe; keine Automatik (Links werden ignoriert), Abfragen, Meldesystem, Navigation, On top; PDF/CSV mit Einsatzort und Aufgabe. Daten bleiben, Ausschalten stellt alles wieder her
- Ziel-Import aus Text/CSV/Excel/Word/Link mit Vollständigkeitsprüfung
- PDF-Nachweis (ohne Unterschriftsfelder), CSV, Backup/Wiederherstellen, Zurücksetzen, Impressum

## Tests
Langzeit-Simulation (2 × 126 Tage, inkl. Weihnachten/Neujahr/Ostern 2027) und Stresstest (769 Tage) ohne Fehler. Nicht auf echtem iPhone geprüft: Auslösen der Kurzbefehle, Siri-Umsetzung (v. a. Wenn-Bedingung), Verhalten bei gesperrtem iPhone.

## Offene Punkte / Ideen
- Gesperrtes iPhone: falls Startzeit zu spät → Automationen schicken Auslösezeit mit (`&t=`, App versteht das bereits)
- Impressum ggf. um Anschrift + E-Mail ergänzen (§ 5 DDG)
- Eigene Domain über ipv64 (CNAME auf GitHub Pages)
- Firmen-Adressliste der UWs bewusst **nicht** im Repo
