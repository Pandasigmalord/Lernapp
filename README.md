# Lernapp

[Direkt lernen](https://pandasigmalord.github.io/Lernapp/) · [Arbeitsstand](KANBAN.md)

Ein persönlicher Lernraum für die Berufsschule. Der erste Kurs behandelt Ablauforganisation in sechs Kapiteln. Lies eine Lektion, probiere die Übungen und wiederhole einzelne Ziele. Für offene Antworten gibt es Lösungsvorschläge und eine eigene Einschätzung anhand von Kriterien. Unter Diagramme kannst du Prozesse frei skizzieren. Die App bewertet keine freien Zeichnungen automatisch.

## Start und Veröffentlichung

Mit Node 24 im Projektordner ausführen

```sh
npm ci
npm test
npm run dev
npm run build
npm run preview
```

Der lokale Pfad ist /Lernapp/. Vite konfiguriert das Unterverzeichnis, die Navigation verwendet Hash-URLs. Bei einer Umbenennung auch die Basis in vite.config.ts und die Redirect-URL anpassen. Für die Veröffentlichung unter Settings → Pages die Quelle GitHub Actions wählen. .github/workflows/pages.yml testet und baut main und veröffentlicht dist. Ein erneuter Lauf ist unter Actions → Lernapp Pages möglich. Die PWA hält die letzte installierte Version vor, bis alle Tabs geschlossen sind. Zum Offline-Lernen einmal den Modus auswählen und die Installation des Offline-Speichers abwarten. Bei Speicherbereinigung kann der Browser Daten entfernen.

## Lernen und Übungsklausur

Im [ersten Fall](https://pandasigmalord.github.io/Lernapp/#lesson/ds-order) stehen die Begriffe und ein Beispiel vor den Übungen. Beim Üben öffnet „Theorie nachlesen“ die zugehörigen Abschnitte direkt in der Aufgabe. Ein Transfer verlangt, dass du das Gelernte auf eine weitere Situation anwendest.

Die [Klausur](https://pandasigmalord.github.io/Lernapp/#exam) berücksichtigt standardmäßig alle sechs Kapitel einschließlich ePK. Der Aufgabenpool wird kapitelweise gemischt. Bei mindestens sechs Aufgaben ist in der Standardauswahl jedes Kapitel vertreten. „Kapitel auswählen“ grenzt auf Kapitel oder einzelne Lernziele ein. Welche Themen die Schule tatsächlich prüft, entscheidet die Lehrkraft.

- Pro richtiger Tabellenzeile, Lücke oder Position gibt es einen Punkt. Bei Mehrfachauswahl und Fehlersuche zählen Treffer abzüglich falscher Markierungen, mindestens null. Pauschales Ankreuzen aller Optionen mit enthaltenen Falschantworten ergibt null.
- Freitext ist optional. Erst bei Abgabe oder Zeitablauf werden die Antworten gesperrt. Du prüfst die ausgefüllten Texte anhand der Musterlösungen und vergibst einen Punkt je erfülltem Kriterium. Der Zwischenstand übersteht ein Neuladen.
- Die App rundet den erreichten Punkteanteil auf ganze Prozent und verwendet dafür den [dezimalen Schlüssel der IHK München](https://www.ihk-muenchen.de/ihk/documents/Berufliche-Bildung/Pr%C3%BCfermanagement/05.1-Notenschl%C3%BCssel_15.09.20.pdf). Beispiel für die Übung sind 17 von 20 Punkten, also 85 % und die Note 2,0. Gewichtung und Rundung sind eigene Übungsregeln.
- Die Nachprüfung startet einen eigenen Übungsdurchlauf mit den Aufgaben, in denen Punkte fehlen. Die Klausur bleibt unverändert. Ältere Ergebnisse ohne Teilpunkte behalten die Wertung pro Aufgabe.

## Speicherung und Datenschutz

Gäste arbeiten im jeweiligen Browser. In den Einstellungen stehen Export, Import und Zurücksetzen bereit. Vor dem Löschen von Website-Daten ein Backup anlegen. Ein lokales Profil schützt auf gemeinsam genutzten Geräten nicht vor Personen mit Zugriff auf das Browserprofil.

Für Gerätewechsel das [Supabase-Setup](docs/cloud.md) einschließlich SQL-Migration, RLS-Test und GitHub OAuth durchführen. Nur VITE_SUPABASE_URL und VITE_SUPABASE_PUBLISHABLE_KEY als öffentliche Actions-Variablen setzen. Lokal .env.example in .env.local kopieren. Ohne beide Werte bleibt die Anmeldung ausgeschaltet. Versuche werden separat gespeichert, konkurrierende Entwürfe müssen aufgelöst werden. Ein Leistungsnachweis unter Aufsicht ist mit diesem Selbstlerntool nicht möglich. Lösungen liegen im Browser vor.

## Architektur und Erweiterung

- src/types.ts enthält die Inhaltstypen. Neue Kurse in einer eigenen Datei als Course anlegen und in src/catalog.ts registrieren. Die Struktur folgt Fach, Lernfeld, Kurs, Kapitel und Lektion mit Lernziel, Abschnitten, Karten, Zusammenfassung und Aufgaben. IDs müssen global eindeutig bleiben. Karten verwenden Lektions-ID und Begriff. Beim Umbenennen eines Begriffs auch die Kartenschlüssel migrieren.
- src/basics.ts und src/advanced.ts enthalten die Lerninhalte. [Matrix für 1–3 und 6](docs/basics.md) und [Matrix für 4–5](docs/advanced.md) ordnen sie den 17 Seiten zu. Die Originaldatei wird nicht veröffentlicht. Musterlösungen sind Lernhilfen.
- Für neue Aufgaben Q.type erweitern und Darstellung in src/Question.tsx, Eingabeprüfung und Bewertung in src/grade.ts sowie Tests ergänzen. answer enthält exakte Optionen in Zeilenfolge, bei offenen Fragen Kriterien. question IDs erhalten, bei fachlich anderen Aufgaben neu vergeben. src/Graph.tsx und graphLayout.ts trennen Form und Position. src/Simulation.tsx enthält das Planspiel.
- src/main.tsx enthält Navigation und Lernpfad. Training.tsx und Runner.tsx organisieren Wiederholung, Karten und Klausuren. Ein bestandener Einzelversuch schaltet nichts frei. Eine beendete Lektionsrunde zählt als Abschluss, der Wissensstand wird separat aus der Versuchshistorie berechnet.
- src/store.tsx verbindet den Browser mit Supabase. journal.ts verwaltet Revisionen, validate.ts prüft importierte Einträge. Neue Datenfelder benötigen passende Validierung und bei Änderungen eine Migration.
- [Ember und weitere Animationsreihen](docs/ember.md) dokumentiert die Erzeugung des Spritesheets und die Zustände.
- scripts/offline.mjs erzeugt nach dem Build einen Cache für statische Dateien. Authentifizierungsantworten und API-Daten gehören nicht dazu.

Die Tests unter tests prüfen unter anderem Bewertung, Diagrammstruktur, Speicherdaten und Synchronisationskonflikte. Die separate SQL-Prüfung ist in der Cloud-Anleitung beschrieben. Physische Geräte und eine echte Supabase-Installation benötigen eigene Abnahmetests.

## Oberflächen und Tests

[Browser-Vorschau](docs/Vorschau.md) · [Prüfprotokoll](docs/Tests.md)

![Lernapp Dashboard](docs/screens/desktop.webp)
