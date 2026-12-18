# Lernstand, Konto und Datenschutz

Ohne Konfiguration kann jeder sofort als Gast lernen. Für den Kontomodus braucht der Betreiber ein Supabase-Projekt und eine GitHub OAuth App. Diese Anleitung richtet beides ein. Eine Anmeldung bei GitHub allein aktiviert die Synchronisation noch nicht.

## Einrichtung für Pandasigmalord/Lernapp

1. Im [Supabase Dashboard](https://supabase.com/dashboard) ein separates Projekt im Tarif **Free** anlegen. Als [Region](https://supabase.com/docs/guides/platform/regions) bietet sich Frankfurt (`eu-central-1`) an. Im [Tarifvergleich](https://supabase.com/pricing) stehen zum Prüfzeitpunkt u. a. zwei aktive Free-Projekte, 500 MB Datenbank pro Projekt und eine mögliche Pause nach einer Woche Inaktivität. Vor Einrichtung erneut prüfen. Bei einer Pause zuerst das Projekt im Dashboard fortsetzen. Die App speichert währenddessen lokal.
2. Im SQL Editor die [Migration](../supabase/migrations/202612170001_progress.sql) einmal vollständig auf dem neuen Projekt ausführen. Das Skript erzeugt die Tabellen im separaten Schema `lernapp`. In der Data API nur das erforderliche Schema `public` für die Funktion verwenden. Das Schema `lernapp` nicht in die Liste der freigegebenen Schemas aufnehmen. Die API muss für den Funktionsaufruf aktiviert sein.
3. Unter Authentication → URL Configuration die [Website- und Rücksprungadresse](https://supabase.com/docs/guides/auth/redirect-urls) festlegen. Site URL und Redirect URLs enthalten jeweils exakt `https://pandasigmalord.github.io/Lernapp/`, einschließlich Großschreibung und letztem Schrägstrich. Für lokale Entwicklung bei Bedarf zusätzlich `http://localhost:5173/Lernapp/` zulassen. Keine Platzhalter für beliebige Subdomains oder andere Repositories verwenden.
4. Unter Authentication → Sign In / Providers → GitHub die angezeigte Callback URL kopieren. Sie hat die Form `https://<projektkennung>.supabase.co/auth/v1/callback`. Im GitHub-Konto **Pandasigmalord** unter Settings → Developer settings → OAuth Apps → New OAuth App den Namen Lernapp, die Pages-URL als Homepage und die *kopierte Supabase-URL* als Authorization callback URL eintragen.
5. Die GitHub Client ID und das neue Client Secret ausschließlich im GitHub-Provider von Supabase eintragen, diesen aktivieren und speichern. In einem dedizierten Projekt ungenutzte Anmeldeanbieter deaktivieren. Die App fordert keine zusätzlichen Repository-Berechtigungen an. Siehe die [Anleitung von Supabase](https://supabase.com/docs/guides/auth/social-sign-in/auth-github).
6. In Supabase unter Connect bzw. Settings → API Keys die Projekt-URL und den [Publishable Key](https://supabase.com/docs/guides/getting-started/api-keys) nachsehen. Die beiden Werte im Repository unter Settings → Secrets and variables → Actions → **Variables** als Repository-Variablen setzen. Für lokale Tests die [Beispieldatei](../.env.example) als `.env.local` kopieren.

| Variable | Erwarteter Wert |
| --- | --- |
| `VITE_SUPABASE_URL` | `https://<projektkennung>.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Öffentlicher Schlüssel mit Präfix `sb_publishable_` |

7. Unter Actions den Workflow **Lernapp Pages** auf `main` erneut starten. Vite liest die Werte beim Build. In der bereits veröffentlichten Version ändert das Eintragen der Variablen allein nichts. Für vollständigen Rückbau beide Variablen entfernen und neu veröffentlichen.

**Wichtig** Sämtliche im Frontend verwendeten Vite-Werte sind öffentlich. Weder ein GitHub Client Secret noch ein Datenbankpasswort, ein privater `sb_secret_`-Schlüssel oder ein Service-Role-Schlüssel gehören in die Website, Buildvariablen oder das Repository. Bei einer Veröffentlichung sofort beim Anbieter widerrufen oder rotieren.

## Ablauf und Grenzen

- Der Browser merkt sich den gewählten Modus und speichert das versionierte Journal nach Änderungen in LocalStorage. Gast, Supabase-Projekt und Konto haben getrennte Speicherbereiche. Offline funktioniert der Gastmodus nach dem Laden der App. Für eine neue Anmeldung oder die Erneuerung einer abgelaufenen Sitzung ist Internet erforderlich.
- Beim Login nutzt Supabase Auth den Codefluss mit PKCE. Der Browser tauscht den zurückgegebenen Code unter Verwendung eines lokal erzeugten Nachweises gegen eine Sitzung. Den Login im selben Browser abschließen. Die Rücksprungroute liegt für diesen Vorgang im SessionStorage. GitHub-Provider-Tokens werden vor dem Speichern der Supabase-Sitzung entfernt. Lernstände landen weder in einem Repository noch in Gists.
- Beim ersten Abgleich holt die App den vorhandenen Cloud-Stand. Nach rund 900 ms Eingabepause, bei erneuter Verbindung, Fensterfokus und periodisch im sichtbaren Tab gleicht sie Änderungen ab. Pro Anfrage sendet sie höchstens 100 Schlüssel. Ein Servereintrag darf höchstens 512 KiB als JSONB-Text belegen. Bei großen Beständen regelmäßig exportieren. Ein Browser kann Daten bei Platzmangel verwerfen.
- `lernapp.state` verwaltet je Konto die Revisionsnummer und eine Kennung für den aktuellen Stand. `lernapp.entries` enthält je Schlüssel Wert und Revision. Der Server sperrt beim Abgleich die Statuszeile für diese Transaktion. Er schreibt nur passende Revisionen. Unabhängige Versuche mit verschiedenen IDs bleiben nebeneinander erhalten. Bei widersprüchlichen Änderungen an demselben Eintrag zeigen die Einstellungen beide Varianten zur Auswahl an. Ein ganzer laufender Durchgang zählt als ein Eintrag. Den gleichen Durchgang möglichst nur in einem Tab gleichzeitig bearbeiten.
- **Gaststand ergänzen** ergänzt nach der ersten Synchronisation und Bestätigung nur fehlende Einträge. Der Gaststand bleibt lokal erhalten. In einem geteilten Browser ist dieser für andere Gäste sichtbar. **JSON exportieren** enthält die aktiven Lernwerte einschließlich Antworten, ohne Sitzung oder Schlüssel. Vor einem Import eigene Sicherung anlegen. Version 1, maximal 10 MB, geprüft gegen die erwarteten Felder. Bei Konflikten vor dem Export die gewünschte Variante auswählen.
- **Gaststand zurücksetzen** löscht den lokalen Gastfortschritt. **Konto-Fortschritt löschen** setzt bei bestehender Verbindung die eigenen Lerneinträge in der Cloud und auf diesem Gerät zurück. Die Statuszeile erhält eine neue Kennung. Ältere Geräte erkennen beim nächsten Abgleich die Löschung. Dort den veralteten Stand verwerfen. Ein Zurücksetzen löscht weder die Supabase-Auth-Identität noch bereits erstellte Exportdateien. Ein vollständiges Entfernen der Auth-Identität erfolgt durch den Betreiber in Supabase Auth → Users. Die Migration löscht über Fremdschlüssel die zugehörigen Tabellenzeilen mit.
- Bei Abmeldung bleiben nach Konto getrennte lokale Fortschritte für den nächsten Login im Browser. Wer lokal Zugang zum Browserprofil hat, kann den Browser-Speicher einsehen. Auf geteilten Geräten vor Verlassen des Gerätes synchronisieren, abmelden und bei Bedarf Website-Daten löschen. Weitere Apps unter derselben GitHub-Pages-Domain können auf denselben Origin-Speicher zugreifen. Nur vertrauenswürdige Projekte auf diesem Host betreiben oder eine eigene isolierte Domain verwenden.

## Prüfung vor der Freigabe

Die [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security) bindet beide Tabellen an die von Supabase ermittelte Nutzer-ID. Die RPC-Funktion `public.lernapp_sync` läuft mit den Rechten des Aufrufers und prüft den Besitzer zusätzlich. Die Rolle `anon` besitzt keine Ausführungsberechtigung. Der Publishable Key allein berechtigt niemanden zum Lesen persönlicher Daten.

Lokale Prüfungen ohne Cloud-Zugang im Projektverzeichnis mit Node 24 ausführen. PGlite ist nur für diesen Test erforderlich.

```sh
npm ci
npm test
npm install --no-save --package-lock=false @electric-sql/pglite@0.6.3
node tests/cloud.mjs
```

Der letzte Test lädt die echte Migration in eine flüchtige PostgreSQL-Instanz mit nachgebildetem `auth.uid()`, zwei Identitäten und einer anonymen Rolle. Er prüft fremde Lese- und Schreibversuche, wiederholte Übermittlung, veraltete Revisionen, unabhängige Änderungen, Größenlimits und Löschung. Die Tests in `tests/journal.test.mjs` prüfen das lokale Zusammenführen. Für einen Ende-zu-Ende-Nachweis zusätzlich diese Schritte im eingerichteten Projekt durchführen.

1. Im Gastmodus eine Antwort eingeben und erneut laden. Mit GitHub anmelden, dieselbe Route prüfen und die Gastdaten bewusst übernehmen.
2. Auf Gerät B mit demselben Konto anmelden. Fortschritt prüfen. Gerät A offline nehmen, verschiedene Aufgaben auf beiden Geräten lösen und A wieder verbinden. Beide Versuche müssen erhalten bleiben.
3. Dieselbe laufende Aufgabe auf beiden Geräten verschieden bearbeiten. Beim Abgleich die Varianten vergleichen und eine auswählen. Erneut auf B synchronisieren.
4. Abmelden, Konto wechseln und auf Trennung der Daten prüfen. Mit einer abgelaufenen Sitzung neu anmelden. Abbruch beim Provider und Rückkehr in den Gastmodus prüfen.
5. Nur mit Testdaten den Kontofortschritt löschen, ein zuvor getrenntes Gerät verbinden und sicherstellen, dass kein alter Stand ohne Nachfrage zurückgeschrieben wird.

## Datenschutz für den Betrieb

[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) protokolliert IP-Adressen zur Sicherheit auch bei Gästen. Beim aktivierten Login verarbeiten GitHub und Supabase die für Identifikation und Sitzung benötigten Angaben. Supabase speichert zusätzlich die synchronisierten Lernwerte einschließlich Freitextantworten. Keine vertraulichen oder personenbezogenen Fallbeispiele eingeben. Die App integriert keine Werbung oder Analysedienste.

[§ 25 TDDDG](https://www.gesetze-im-internet.de/ttdsg/__25.html) verlangt eine Prüfung je Speicherzweck. Die App nutzt den Browser-Speicher für den gewählten Lernmodus, das Fortsetzen von Aufgaben, die angeforderten Einstellungen, die Offline-Funktion und bei Anmeldung für die Sitzung. Der Betreiber muss bewerten, ob der betreffende Zugriff für die ausdrücklich gewünschte Funktion unbedingt erforderlich ist. Für weitere Zwecke ist vor Aktivierung die Einwilligungspflicht zu prüfen. Aus dem Einsatz von LocalStorage allein folgt keine Ausnahme.

Vor einem öffentlichen oder schulischen Einsatz die [DSGVO](https://eur-lex.europa.eu/legal-content/DE/ALL/?uri=CELEX%3A32016R0679) für den konkreten Betrieb prüfen. Insbesondere die verantwortliche Stelle und Kontaktmöglichkeit, Zwecke und Rechtsgrundlagen, Empfänger, Speicherfristen, mögliche Drittlandübermittlungen, Betroffenenrechte und Beschwerdemöglichkeit im Datenschutzhinweis ergänzen. Verträge zur Auftragsverarbeitung und die tatsächlichen Datenflüsse einschließlich Authentifizierung und Protokollen prüfen. Die Wahl der Datenbankregion allein beantwortet diese Fragen nicht.
