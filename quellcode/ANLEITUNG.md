# Arbeitszeit-App – Anleitung

Web-App (PWA). Alle Daten (Zeiten, Zuhause, Ziele) bleiben nur auf deinem Handy.
Im Code steht keine Standortliste – Ziele legst du selbst an.

## 1. Kostenlos online stellen
Inhalt von `docs/` (inkl. Link-Ordner) z. B. bei GitHub Pages hochladen (öffentliches Repo → Settings → Pages → Branch main / root).
Adresse: `https://DEIN-NAME.github.io/REPO/`

## 2. Aufs iPhone
In **Safari** öffnen → Teilen → „Zum Home-Bildschirm“ → **„Als Web-App öffnen“ ausschalten** → Hinzufügen.
Grund: Automationen öffnen Links immer in Safari; eine Web-App hätte einen getrennten Speicher.
Läuft die App doch als Web-App, zeigt sie eine Warnung mit Umzug per Backup.
Safari kann Daten nach ca. 7 Tagen ohne Nutzung löschen → die App erinnert alle 3 Wochen an ein Backup.

## 3. Ersteinrichtung (jederzeit auch später unter Einstellungen)
- **Zuhause speichern** (zuhause sein) – nur für die Automatik nötig.
- **Ziele anlegen** – Name genügt. Die Position kannst du später **vor Ort** mit einem Tipp merken
  („📍 Bin vor Ort – Position merken“). Neue Ziele gehen auch direkt beim Losfahren.

## 4. Automationen – per Assistent
Einstellungen → **Automationen** → Eintrag antippen. Der Assistent führt dich durch:
1. **Link kopieren** (ein Tipp)
2. **Kurzbefehle-App öffnen** (ein Tipp)
3. Die angezeigten Schritte in Kurzbefehle durchtippen und den Link einsetzen

**Oder mit Siri** (iOS 27): „① Siri“ kopieren → in Kurzbefehle bei „Beschreibe einen Kurzbefehl“ einsetzen.
Siri legt Name, Auslöser, Kommentar (was sie macht) und „URL öffnen“ an – die Adresse fügt Siri nicht ein.
Danach „② Link“ kopieren → in „URL öffnen“ ins Feld URL einsetzen → Fertig.

Lesbare Links: `…/arbeitsbeginn-auto/`, `…/arbeitsbeginn-weg/`, `…/feierabend/`, `…/abfrage-morgens/`,
`…/abfrage-nachmittags/`, `…/losfahren/`.

Verfügbar: Arbeitsbeginn (Auto verbindet / Zuhause verlassen), Feierabend (Zuhause ankommen),
Abfragen morgens/nachmittags, Widget „Losfahren“.
Sobald eine Automation das erste Mal auslöst, zeigt die App **✓ aktiv**. Jede Automation lässt sich
in der App ausschalten (der Auslöser wird dann ignoriert).

Schutzregeln: Automatischer Start nur im Startfenster (Standard 04:00–11:00) und nur, wenn heute noch
kein Arbeitstag erfasst ist; erneutes Verbinden mit dem Auto während der Arbeit wird ignoriert;
Fahrten unter 30 min ohne Ziel zählen nicht; vergessener Feierabend wird nachgefragt.

## 5. Erinnerungen
Einstellungen → **Erinnerungen**: „Moin! Schon losgefahren?“, „Schon zuhause?“ und
„Im Meldesystem abgemeldet?“ – je ein Schalter + Uhrzeit.

## 6. Ohne Automatik
Einstellungen → Automatik „Aus“. Dann Widget „Losfahren“ (`…/?a=start`) und Knopf „Feierabend“.

## 7. PDF
Export → Zeitraum → PDF erstellen → Teilen/Speichern. Backup (JSON) regelmäßig sichern.
