# Arbeitszeit-App – Anleitung

Web-App (PWA). Alle Daten (Zeiten, Zuhause, Ziele) bleiben nur auf deinem Handy.
Im Code steht keine Standortliste – Ziele legst du selbst an.

## 1. Kostenlos online stellen
Inhalt von `docs/` (4 Dateien) z. B. bei GitHub Pages hochladen (öffentliches Repo → Settings → Pages → Branch main / root).
Adresse: `https://DEIN-NAME.github.io/REPO/`

## 2. Aufs iPhone
In **Safari** öffnen → Teilen → „Zum Home-Bildschirm“. Immer über dieses Symbol öffnen.

## 3. Ersteinrichtung (jederzeit auch später unter Einstellungen)
- **Zuhause speichern** (zuhause sein) – nur für die Automatik nötig.
- **Ziele anlegen** – Name genügt. Die Position kannst du später **vor Ort** mit einem Tipp merken
  („📍 Bin vor Ort – Position merken“). Neue Ziele gehen auch direkt beim Losfahren.

## 4. Automatische Erkennung – so funktioniert sie
| Ereignis | Auslöser (iOS-Kurzbefehle, läuft im Hintergrund) | Link |
|---|---|---|
| Arbeitsbeginn | **Auto-Bluetooth/CarPlay verbindet** (4–10 Uhr) – oder: Zuhause *verlassen* | `…/?a=start&src=auto` |
| Feierabend | Zuhause *ankommen* | `…/?a=ende&src=auto` |
| Einsatzort | automatisch, wenn du die App am Ziel öffnest (Ziel mit Position, 500 m) | – |

Einrichten: Kurzbefehle → Automation → „+“ → Bluetooth (bzw. CarPlay / Verlassen / Ankommen)
→ **Sofort ausführen** → Aktion **„URL öffnen“** mit dem Link.

Tipp – exakte Uhrzeit mitgeben: In der Automation zuerst „Datum formatieren“ (Aktuelles Datum, ISO 8601),
dann URL `…/?a=start&src=auto&t=[Formatiertes Datum]`. Dann zählt der Moment des Auslösens, auch wenn die App später öffnet.

Schutzregeln der App:
- Fahrt **unter 30 min ohne Ziel** (Bäcker, Tanken) → wird verworfen.
- Nur ein Arbeitstag gleichzeitig; doppelte Auslöser werden ignoriert.
- **Feierabend vergessen?** Beim nächsten Start fragt die App nach der Uhrzeit (Vorschlag = deine übliche Dauer).
- Ziel nicht gewählt? Wird am Ziel automatisch erkannt oder beim Feierabend abgefragt.
- Nach dem Feierabend: einmalig **+15 min … +2 h / eigene Zeit**.

## 5. Abfragen & Erinnerungen (Einstellungen → einzeln ein/aus, Uhrzeit wählbar)
- **Ab 06:00 „Schon losgefahren?“** – Ja jetzt / Ja um [Uhrzeit] / Noch nicht (fragt in 30 min wieder) / Heute frei.
- **Ab 16:00 „Schon zuhause?“** – Ja jetzt / Ja seit [Uhrzeit] / Noch nicht.
- **Ab 16:00 „Im Meldesystem abgemeldet?“** – außerdem beim Verlassen des Ziels (wenn App offen) und vor dem Feierabend-Abschluss. Bestätigung wird am Tag gespeichert (Verlauf: „✓ abgemeldet“).

Die Fragen erscheinen, sobald die App geöffnet ist. Damit sie pünktlich von selbst kommen:
Kurzbefehle → Automation → **Tageszeit** 06:00 (Mo–Fr) → Sofort ausführen → URL öffnen `…/?a=check`
und dasselbe für 16:00. Ist eine Frage abgeschaltet oder schon erledigt, zeigt die App nur „Alles erledigt ✓“.

## 6. Ohne Automatik
Einstellungen → Automatik „Aus“. Dann Widget „Losfahren“ (`…/?a=start`) und Knopf „Feierabend“.

## 7. PDF
Export → Zeitraum → PDF erstellen → Teilen/Speichern. Backup (JSON) regelmäßig sichern.
