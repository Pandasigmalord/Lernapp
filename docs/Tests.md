# Prüfprotokoll

Die automatisierten Tests verwenden synthetische Lernstände. Die Bildschirmfotos in der [Vorschau](Vorschau.md) stammen aus Chromium.

| Prüfung | Beobachtung |
| --- | --- |
| TypeScript und Vite | Produktionsbuild erfolgreich. Vite weist auf die für diesen Browserbuild irrelevante React-Direktive „use client“ in Lucide hin. |
| npm test | 23 Tests bestanden. Inhalte, Antworten, Knoten und Kanten, Importschutz, lokale Speicherstände und Synchronisationskonflikte. |
| Übungen | Alle 78 Aufgaben im Chromium-Browser bei 320 CSS-Pixeln mit den hinterlegten Referenzen gelöst. 16 offene Antworten wurden mit der Selbstbewertung geprüft. Die erwarteten Werte stammen aus dem Kurs. Dies ist ein Funktionstest, keine unabhängige Bestätigung der Musterlösungen. |
| Layout | Chromium und WebKit, 320, 375, 390, 430, 768, 820, 1024, 1280, 1440 und 1920 CSS-Pixel. Zusätzlich 568 × 320 und 844 × 390. Kein horizontaler Seitenüberlauf in den geprüften Ansichten. Große Diagramme besitzen einen eigenen verschiebbaren Ausschnitt. |
| Ablauf | Gastwahl per Touch, Lektion und Sortieren, Tabellen, Freitext, Reload, Fehlerliste, Karten, Diagrammentwurf, Klausur samt Endzeit, Import und Export. |
| Bedienung | Chromium prüft Eingabetaste, Drag-and-drop, Vollbild, Listenauswahl, automatische Abgabe nach simuliertem Zeitablauf und die zehn Spriteanimationen einschließlich Reduzierung und Abschalten. |
| Offline | Chromium und WebKit mit gestopptem lokalen HTTP-Server. Planspiel und Diagrammübung nach Reload erreichbar. Änderung von HTML und Cache-Version, Tabs schließen und wieder öffnen. Neuer Titel sichtbar, Auslastung erhalten. WebKits künstlicher Offline-Schalter führte beim Reload zu einem internen Browserfehler. Der getrennte Server-Test lief erfolgreich. |
| PostgreSQL | Migration in PGlite mit nachgebildetem auth.uid(). Zwei Konten und anonyme Rolle, RLS, RPC, Konflikte, erneute Übermittlung, unabhängige Änderungen und Löschen geprüft. |
| Sicherheitscheck | npm audit meldete keine bekannten Schwachstellen. Stichproben auf Schlüsselpräfixe und JWT-Muster in Quellen und Build ohne Treffer. Kein vollständiges Sicherheitsaudit. |

## Lokal nachstellen

Node 24 und Python mit Playwright verwenden. Für die Tests eine freie lokale Umgebung ohne echte Kontodaten wählen.

```sh
npm ci
npm test
npm run build
python -m pip install playwright
python -m playwright install chromium webkit
npm run preview -- --host 127.0.0.1 --port 4173
```

In einem zweiten Terminal im Projektordner

```sh
python tests/browser.py
WEBKIT=1 python tests/browser.py
python tests/course.py
python tests/interactions.py
python tests/exam.py
python tests/offline.py
WEBKIT=1 python tests/offline.py
```

Für einen eigenen Chromium-Pfad CHROME setzen. SHOTS bestimmt den Ausgabeordner der Screenshots. Die Browserläufe verwenden einen frischen Browserkontext. offline.py startet einen eigenen Server auf Port 4129. Die SQL-Prüfung ist in [cloud.md](cloud.md) beschrieben.

## Nachprüfung vom 18.12.2026

Der aktuelle Produktionsbuild wurde mit Chromium und simulierten Fenstergrößen geprüft. Die Angaben zu WebKit oben stammen aus dem vorherigen Durchlauf. Der neue Test exam.py prüft die Reihenfolge der ersten Lektion, das Nachlesen, ePK in einer Klausur über sechs Kapitel, die gezielte Auswahl einer Lektion und die Abgabe mit gesperrtem Freitext. Die vier Aufgaben ergeben 5 + 9 + 2 + 1 von 20 Punkten. Nach dem Neuladen bleiben die Kriterien und die Note 2,0 erhalten. Die Nachprüfung enthält genau die drei unvollständig gelösten Aufgaben. Die Notenfunktion wurde zusätzlich einmalig für alle 101 ganzzahligen Werte mit der verlinkten IHK-Tabelle verglichen.

## Noch offen

- Echte Anmeldung, Ablauf und Wechsel von Sitzungen, Gerätewechsel und Abgleich mit einem eingerichteten Supabase-Projekt.
- iPhone, iPad, physische Tastatur und eingeblendete Bildschirmtastatur auf echter Hardware, Installation vom Safari-Teilen-Menü. WebKit ist ein Test der Engine, kein physischer Safari-Test.
- Lehrkraft-Abgleich der in der [Matrix](advanced.md) besprochenen Deutungen insbesondere in 4.2, 4.3 und 5.1. Die freie Skizze gibt Strukturhinweise, keine vollständige semantische Prüfung.
