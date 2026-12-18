import type { Chapter, Graph, Q } from "./types";

const binary = ["Richtig", "Falsch"];
const process = (id: string, label: string, parts?: string[]) => ({
  parts,
  id,
  label,
  shape: "process",
});
const delivery: Graph = {
  kind: "wkd",
  nodes: [
    process("a", "Kunden beraten"),
    process("b", "Angebot erstellen", [
      "Leistungsumfang definieren",
      "Aufwand kalkulieren",
      "Angebot dokumentieren",
    ]),
    process("c", "Vertrag abschließen"),
    process("d", "Projekt planen", [
      "Projektauftrag anlegen",
      "Ressourcen zuweisen",
      "Terminplan erstellen",
    ]),
    process("e", "Hardware beschaffen"),
    process("f", "Lösung entwickeln", [
      "Software konfigurieren",
      "Schnittstellen einrichten",
      "Tests durchführen",
    ]),
    process("g", "System implementieren"),
    process("h", "Service betreiben", [
      "Tickets erfassen",
      "Incidents bearbeiten",
      "SLA überwachen",
    ]),
    process("i", "Kunden betreuen", [
      "Feedback einholen",
      "Service-Reviews durchführen",
    ]),
  ],
  edges: [
    ["a", "b"],
    ["b", "c"],
    ["c", "d"],
    ["d", "e"],
    ["d", "f"],
    ["e", "g"],
    ["f", "g"],
    ["g", "h"],
    ["h", "i"],
  ],
};

// Preserve a question's identity when reordering lessons or inserting variants.
function task(
  id: string,
  source: string,
  prompt: string,
  answer: string[],
  why: string,
  extra: Partial<Q> = {},
): Q {
  return { id, source, prompt, answer, why, type: "text", level: 2, ...extra };
}

const incident =
  "DataSol leitet einen Serviceauftrag intern weiter. Während des Urlaubs bleibt er liegen. Die Lieferfrist verstreicht und der Kunde tritt zurück. Auch bei früheren Aufträgen war die Vertretung unklar.";
const distinction =
  "Akutes Problem heißt hier, dass etwas im Fall schon schiefläuft. Eine langfristige Folge droht, wenn diese Schwäche bestehen bleibt.";
const problem = ["Akutes Problem", "Langfristige Folge"];
const instruments = [
  "Checkliste",
  "Vertretungsplan",
  "Aufgabenmanagement",
  "Prozessdiagramm",
  "Dokumentation",
  "Ticketsystem",
];
export const c1: Chapter = {
  id: "c1",
  title: "Organisatorische Schwachstellen",
  lessons: [
    {
      id: "ds-order",
      title: "Der verlorene Servicevertrag",
      goal: "Ich kann akute Probleme, langfristige Folgen und strukturelle Ursachen unterscheiden.",
      sections: [
        {
          title: "Warum ein guter Auftrag scheitert",
          body: "DataSol entwickelt Software für Dauerparker. Der Vertrieb gewinnt einen Parkhauskonzern als Kunden und leitet den Serviceauftrag intern weiter. Dann beginnt der Urlaub einer zuständigen Person. Niemand übernimmt die Bearbeitung, der Liefertermin verstreicht und der Kunde tritt zurück.",
        },
        {
          title: "Akutes Problem · Was ist passiert?",
          body: "Ein akutes Problem kannst du im Fall direkt beobachten. Der Auftrag wurde zu spät bearbeitet. Auch bei früheren Aufträgen gab es Warnzeichen. Angebote werden zweimal kalkuliert, Tickets warten tagelang, die Urlaubsvertretung ist unklar und Kunden hören verschiedene Versionen zum Auftragsstand.",
        },
        {
          title: "Langfristige Folge · Was könnte daraus werden?",
          body: "Eine langfristige Folge beschreibt ein Risiko für das Unternehmen, wenn das Problem bestehen bleibt. Wiederholte Doppelarbeit erhöht auf Dauer den Aufwand und die Kosten. Bleiben die Ursachen bestehen, wiederholen sich Fehler und Verzögerungen. Die Kundschaft wird unzufrieden, Vertrauen und Ruf leiden. Weitere Aufträge und Kunden können verloren gehen. Wettbewerber gewinnen an Boden.",
        },
        {
          title: "Ein Beispiel zum Unterscheiden",
          body: "Eine Kundin wartet seit Montag auf eine Antwort. Das ist ein akutes Problem, auch wenn es schon mehrere Tage dauert. Wechselt sie wegen wiederholter Wartezeiten beim nächsten Auftrag zur Konkurrenz, wäre das eine langfristige Folge.\n\nBei DataSol ist der Rücktritt dieses einen Kunden schon passiert. Dass weitere Kunden abspringen könnten, ist das Risiko für die Zukunft.",
        },
        {
          title: "Einzelfehler oder Systemfehler?",
          body: "Ein individuelles Fehlverhalten läge etwa vor, wenn jemand eine klare, praktikable Vorschrift missachtet. Hier fehlt schon die verbindliche Übernahme samt Kontrolle. Der Vertrieb hat weitergeleitet. Ob jemand den Auftrag übernimmt, bleibt offen. Diese Lücke kann auch beim nächsten Urlaub auftreten.",
        },
      ],
      summary:
        "Prüfe, was tatsächlich passiert ist, welche Folgen künftig drohen und welche Regel den Vorfall verhindert hätte.",
      cards: [
        [
          "Warum verlor DataSol den Auftrag?",
          "Während des Urlaubs blieb der weitergeleitete Auftrag liegen. DataSol verpasste den Liefertermin und der Kunde trat zurück.",
        ],
        [
          "Strukturelles Organisationsproblem",
          "Eine Lücke in Regeln, Abläufen oder Zuständigkeiten kann auch bei wechselnder Besetzung denselben Fehler verursachen.",
        ],
        [
          "Doppelkalkulation und Wettbewerbsnachteil",
          "Die doppelte Kalkulation ist unmittelbar sichtbar. Steigende Kosten und verlorene Wettbewerbsvorteile sind mögliche langfristige Folgen.",
        ],
      ],
      questions: [
        task(
          "ds-sequence",
          "S. 1 · Zusatzübung",
          "Rekonstruiere den Vorfall in zeitlicher Reihenfolge.",
          [
            "Vertrag verhandeln",
            "Auftrag intern weiterleiten",
            "Bearbeitung bleibt im Urlaub aus",
            "Lieferfrist verstreicht",
            "Kunde tritt zurück",
          ],
          "Der Vertrieb hat den Auftrag weitergeleitet. Bei der Übergabe an die nächste Stelle fehlt die Bearbeitung. Der Rücktritt folgt auf die versäumte Frist.",
          {
            type: "sort",
            options: [
              "Auftrag intern weiterleiten",
              "Lieferfrist verstreicht",
              "Vertrag verhandeln",
              "Kunde tritt zurück",
              "Bearbeitung bleibt im Urlaub aus",
            ],
            level: 1,
          },
        ),
        task(
          "ds-effects",
          "S. 2 · 1.1 · Lösung aus dem Blatt",
          "Was ist bei DataSol bereits schiefgelaufen und was droht auf Dauer? Ordne jede Aussage ein.",
          [0, 1, 1, 0, 1, 0, 0, 1, 0, 1].map((i) => problem[i]),
          "Ein seit Tagen offenes Ticket ist bereits beobachtbar. Wiederholen sich solche Verzögerungen, kann das Vertrauen sinken. Ebenso ist die doppelte Kalkulation das konkrete Problem, dauerhaft höhere Kosten sind eine mögliche Folge.",
          {
            type: "table",
            tip:
              distinction +
              " Beispiel aus dem Versandhandel · Ein Paket geht an die falsche Adresse. Bei wiederholten Pannen könnten Stammkunden abwandern.",
            options: problem,
            rows: [
              "Doppelte Angebotskalkulation",
              "Dauerhaft höhere Kosten und Mehrarbeit",
              "Verlust weiterer Kunden und Aufträge",
              "Unklare Vertretung im Urlaub",
              "Auch künftige Aufträge könnten sich verzögern oder Fehler enthalten",
              "Seit Tagen offene Tickets",
              "Widersprüchliche Auskünfte",
              "Auf Dauer sinken Kundenzufriedenheit und Vertrauen",
              "Serviceauftrag nicht fristgerecht bearbeitet",
              "Rufschaden und Wettbewerbsnachteile",
            ],
          },
        ),
        task(
          "ds-analysis",
          "S. 2 · 1.2 · Lösung aus dem Blatt",
          "Ist der Vertragsverlust eher ein persönlicher Fehler oder ein strukturelles Problem? Begründe mit der Übergabe und der Gefahr einer Wiederholung.",
          [
            "Weiterleitung erwähnt",
            "Vertretungslücke erläutert",
            "Fehlende Kontrolle und Wiederholungsgefahr begründet",
          ],
          "Der Vertrieb gab den Auftrag weiter. Es fehlten eine verbindliche Vertretung und die Kontrolle, ob die Bearbeitung begann. Dieselbe Lücke kann weitere Aufträge treffen. Das spricht für eine strukturelle Ursache.",
          { type: "case", level: 3, context: incident },
        ),
        task(
          "ds-evidence",
          "S. 2 · Zusatzübung",
          "Welche Beobachtungen sprechen besonders für eine strukturelle Ursache?",
          [
            "Ähnliche Probleme treten wiederholt auf.",
            "Es fehlt eine feste Vertretungsregel.",
          ],
          "Eine wiederkehrende Lücke in der Zuständigkeit erklärt die Ausfälle. Der reine wirtschaftliche Schaden zeigt noch keine Ursache.",
          {
            type: "multi",
            context: incident,
            options: [
              "Der Vertrag ist lukrativ.",
              "Ähnliche Probleme treten wiederholt auf.",
              "Es fehlt eine feste Vertretungsregel.",
              "Die Software kommt am Markt gut an.",
            ],
          },
        ),
      ],
    },
    {
      id: "ds-cover",
      title: "Übergaben absichern",
      goal: "Ich kann Zuständigkeiten organisieren und passende Hilfsmittel für transparente Abläufe auswählen.",
      sections: [
        {
          title: "Vor der Abwesenheit",
          body: "Gib jedem Auftrag und jedem Ticket eine verantwortliche Rolle. Bestimme für Urlaub und Krankheit eine Vertretung mit passenden Zugriffsrechten. Informiere das Team über Zuständigkeiten und Änderungen. Eine plötzliche Erkrankung muss auch ohne persönliche Übergabe beherrschbar sein.",
        },
        {
          title: "Beim Bearbeiten",
          body: "Einheitliche Schritte für Angebote und Kundenanfragen helfen allen Beteiligten. Ein Prozessdiagramm zeigt die Reihenfolge. Eine Checkliste sichert einzelne Schritte. Im Ticketsystem lässt sich jede Anfrage nachverfolgen. Im Aufgabenmanagement verteilt das Team Arbeit und kontrolliert Termine.",
        },
        {
          title: "Beispiel für eine Übergabe",
          body: "Der Vertrieb erfasst den Auftrag zentral → die eingeteilte Vertretung bestätigt die Übernahme → das Team prüft regelmäßig offene Vorgänge. Der Vertretungsplan zeigt, wer übernimmt. Die Dokumentation zeigt, was bereits erledigt ist und welcher Schritt noch fehlt.",
        },
      ],
      summary:
        "Für eine belastbare Übergabe müssen Auftrag, verantwortliche Rolle, nächster Schritt und Termin sichtbar sein.",
      cards: [
        [
          "Wie hilft ein Vertretungsplan bei Krankheit?",
          "Er regelt vorab, welche Rolle offene Aufgaben auch bei plötzlicher Abwesenheit übernimmt.",
        ],
        [
          "Checkliste oder Prozessdiagramm?",
          "Die Checkliste hilft beim Abhaken einzelner Schritte. Das Diagramm zeigt, wie die Schritte zusammenhängen.",
        ],
        [
          "Wie erkenne ich einen liegen gebliebenen Auftrag?",
          "Eine gemeinsame Übersicht zeigt Status, Zuständigkeit und Frist. Die regelmäßige Prüfung macht fehlende Übernahmen sichtbar.",
        ],
      ],
      questions: [
        task(
          "ds-prevent",
          "S. 2 · 1.3 · Lösung aus dem Blatt",
          "Entwirf einen Übergabeplan für DataSol. Wer übernimmt Aufträge und Tickets bei Urlaub oder Krankheit? Wie werden Bearbeitung, Übersicht, Kontrolle und Information des Teams geregelt?",
          [
            "Verantwortung für Aufträge und Tickets geklärt",
            "Urlaub und Krankheit geregelt",
            "Abläufe vereinheitlicht",
            "Zentrale Übersicht und regelmäßige Kontrolle vorgesehen",
            "Team informiert",
          ],
          "Weise jedem Vorgang eine zuständige Rolle samt Vertretung zu. Gib für Angebote und Anfragen feste Schritte vor, halte den Status zentral fest und prüfe offene Vorgänge regelmäßig. Informiere das Team über die neuen Regeln.",
          { type: "case", context: incident },
        ),
        task(
          "ds-tools",
          "S. 2 · 1.4 · Lösung aus dem Blatt",
          "Welches Werkzeug passt am besten zum jeweiligen Zweck?",
          [5, 3, 1, 2, 0, 4].map((i) => instruments[i]),
          "Die Werkzeuge ergänzen sich. Der Vertretungsplan regelt die Zuständigkeit, das Ticketsystem verfolgt den Vorgang und die Dokumentation macht den bisherigen Verlauf verständlich.",
          {
            type: "match",
            options: instruments,
            rows: [
              "Serviceanfragen erfassen und verfolgen",
              "Abläufe grafisch darstellen",
              "Zuständigkeit bei Ausfall regeln",
              "Aufgaben im Team verteilen und kontrollieren",
              "Arbeitsschritte abhaken",
              "Bisheriges Vorgehen nachvollziehbar festhalten",
            ],
          },
        ),
        task(
          "ds-illness",
          "S. 2 · Zusatzübung",
          "Die zuständige Person ist plötzlich krank. Welche Regel funktioniert auch ohne ihre Mitwirkung?",
          ["Die eingeteilte Vertretung prüft die zentrale Warteschlange."],
          "Ein zentraler Arbeitsstand und geregelter Zugriff ermöglichen die Übernahme auch bei überraschender Abwesenheit.",
          {
            type: "single",
            options: [
              "Die erkrankte Person verteilt alle Vorgänge neu.",
              "Alle warten auf eine persönliche Übergabe.",
              "Die eingeteilte Vertretung prüft die zentrale Warteschlange.",
            ],
            level: 1,
          },
        ),
        task(
          "ds-bonus",
          "S. 2 · Bonus · Eigener Lösungsvorschlag",
          "Wie regelt dein Ausbildungsbetrieb oder ein erfundenes Team Urlaub und Krankheit? Erkläre an einem anonymen Beispiel, wie Transparenz entsteht.",
          [
            "Geplante Abwesenheit beschrieben",
            "Kurzfristigen Ausfall berücksichtigt",
            "Sichtbarkeit offener Aufgaben erläutert",
          ],
          "Beispiel aus einem fiktiven Betrieb. Vor dem Urlaub wird die Übergabeliste gemeinsam geprüft. Bei Krankheit springt der im Dienstplan benannte Support ein. Das Team sieht im Ticketsystem, was noch offen ist. Andere betriebliche Lösungen sind möglich.",
          { transfer: true },
        ),
      ],
    },
  ],
};
const [structure, action] = ["Aufbauorganisation", "Ablauforganisation"];
const times = ["Durchlaufzeit", "Reaktionszeit", "Ausfallzeit"];
export const c2: Chapter = {
  id: "c2",
  title: "Grundlagen der Ablauforganisation",
  lessons: [
    {
      id: "org-structure",
      title: "Aufbau und Ablauf",
      goal: "Ich kann Aufbauorganisation und Ablauforganisation unterscheiden und an Beispielen erklären.",
      sections: [
        {
          title: "Aufbau · Betrieb in Bereitschaft",
          body: "Die Aufbauorganisation gliedert den Betrieb in Aufgabenbereiche, Stellen und Abteilungen. Sie legt Verantwortlichkeiten, Entscheidungsrechte und hierarchische Beziehungen fest. Wer darf ein Angebot freigeben? Wer vertritt den Support?",
        },
        {
          title: "Ablauf · Betrieb in Aktion",
          body: "Die Ablauforganisation gestaltet die sachliche, zeitliche und räumliche Abfolge der Arbeit. Welche Tätigkeit folgt auf welche? Wann und wo findet sie statt? Beispiel aus dem Service. Erst wird die Dringlichkeit geprüft, dann das zuständige Support-Level ausgewählt.",
        },
        {
          title: "Wie greifen beide ineinander?",
          body: "Die Aufbauorganisation benennt eine Vertretung. Die Ablauforganisation regelt, wie diese Vertretung offene Tickets übernimmt und dokumentiert. Abteilungen brauchen eindeutige Aufgaben und abgestimmte Übergaben. Auch interne Arbeitsanweisungen gehören zum Ablauf. Das gilt etwa für die Frage, wie und wo du einen Bericht ablegst.",
        },
      ],
      summary:
        "Frage bei jedem Beispiel, ob es um Zuständigkeit und Befugnis oder um die konkrete Durchführung der Arbeit geht.",
      cards: [
        [
          "Aufbauorganisation",
          "Der strukturelle Rahmen mit Abteilungen, Stellen, Hierarchien, Verantwortlichkeiten und Befugnissen.",
        ],
        [
          "Ablauforganisation",
          "Die sachliche, zeitliche und räumliche Gestaltung von Arbeitsprozessen.",
        ],
        [
          "Urlaubsvertretung bestimmen oder Übergabe planen?",
          "Die Vertretungsrolle zählt zum Aufbau. Die Reihenfolge der Übergabe gehört zum Ablauf.",
        ],
      ],
      questions: [
        task(
          "org-classify",
          "S. 3 · 2.1 · Lösung aus dem Blatt",
          "Ordne alle sieben Maßnahmen der passenden Organisationsform zu.",
          [structure, action, structure, action, structure, action, action],
          "Eigene Abteilungen, Freigaberecht und benannte Vertretung legen Verantwortung fest. Reihenfolge, Priorisierung, automatische Aufgabenerstellung und standardisierte Ablage regeln die Ausführung. Die Ordnerstruktur steht hier für die Art der Ablage.",
          {
            type: "table",
            options: [structure, action],
            rows: [
              "Vertrieb, Entwicklung und Service bilden eigene Abteilungen.",
              "Die Schritte eines Kundenauftrags haben eine feste Reihenfolge.",
              "Die Vertriebsleitung darf Angebote freigeben.",
              "Tickets erst priorisieren, dann einem Support-Level zuteilen.",
              "Für den Urlaub ist eine feste Person für First-Level-Anfragen bestimmt.",
              "Ein eingehender Auftrag erzeugt automatisch eine Ticketaufgabe.",
              "Projektdokumente nach einem einheitlichen Ordnerschema ablegen.",
            ],
          },
        ),
        task(
          "org-axis",
          "S. 3 · Zusatzübung",
          "Welche drei Dimensionen der Arbeitsfolge gestaltet die Ablauforganisation?",
          ["Zeitlich", "Sachlich", "Räumlich"],
          "Sie beschreibt Zeitpunkt, inhaltliche Reihenfolge und Ort der Tätigkeit. Die Hierarchie der Stellen gehört zur Aufbauorganisation.",
          {
            type: "multi",
            options: ["Zeitlich", "Hierarchisch", "Sachlich", "Räumlich"],
          },
        ),
        task(
          "org-transfer",
          "S. 3 · 2.2 · Eigener Lösungsvorschlag",
          "Erfinde je ein Beispiel für Aufbau und Ablauf. Lass einen Lernpartner die Beispiele zuordnen oder löse sie später selbst. Begründe beide Zuordnungen.",
          [
            "Ein Beispiel nennt Zuständigkeit oder Befugnis",
            "Ein Beispiel beschreibt die Durchführung",
            "Zuordnung begründet",
          ],
          "Die Teamleitung ist für Releases verantwortlich und darf die Freigabe erteilen. Das regelt eine Befugnis, also den Aufbau. Vor jedem Release wird getestet, dann dokumentiert und schließlich veröffentlicht. Das regelt die Abfolge, also den Ablauf.",
          { transfer: true },
        ),
        task(
          "org-transfer-auto",
          "S. 3 · Zusatzübung",
          "Eine Regel schreibt vor, an welchem Ort ein Server geprüft wird. Welcher Bereich ist betroffen?",
          [action],
          "Wo eine konkrete Tätigkeit stattfindet, betrifft die räumliche Gestaltung des Ablaufs.",
          {
            transfer: true,
            type: "single",
            options: [structure, action],
            level: 1,
          },
        ),
      ],
    },
    {
      id: "org-capacity",
      title: "Das Dilemma der Ablaufplanung",
      simulation: true,
      goal: "Ich kann den Zielkonflikt zwischen Auslastung und kurzen Zeiten erklären und Maßnahmen für IT-Wartungen ableiten.",
      sections: [
        {
          title: "Ein enges Wartungsfenster",
          body: "Viele Mittelständler vergeben den IT-Betrieb an spezialisierte Dienstleister. Serverumzüge und Sicherheitsupdates finden oft nachts oder am Wochenende statt, um den Alltag zu schützen. Ein Service Level Agreement (SLA) vereinbart verbindliche Leistungswerte wie Reaktionszeit und Verfügbarkeit.",
        },
        {
          title: "Drei verschiedene Uhren",
          body: "Die Reaktionszeit läuft von der Meldung bis zur vereinbarten ersten Reaktion. Die Durchlaufzeit umfasst den gesamten Vorgang vom Eingang bis zum Abschluss einschließlich Wartezeiten. Die Ausfallzeit misst die Dauer der Nichtverfügbarkeit des Systems.",
        },
        {
          title: "Beispiel mit einer Störung",
          body: "Um 22.00 Uhr fallen die Systeme aus und der Kunde meldet die Störung. Um 22.10 Uhr reagiert das Team. Ab 22.40 Uhr läuft alles wieder, um 23.00 Uhr ist der Vorgang dokumentiert und geschlossen. Das ergibt 10 Minuten Reaktionszeit, 40 Minuten Ausfallzeit und 60 Minuten Durchlaufzeit.",
        },
        {
          title: "Auslastung und Puffer berechnen",
          body: "Eine Personenstunde ist eine Stunde Arbeit einer Person. Zwei Personen haben in vier Stunden zusammen acht Personenstunden zur Verfügung.\n\nAuslastung = verplante Zeit ÷ verfügbare Zeit × 100. Bei sechs verplanten Stunden sind das 6 ÷ 8 × 100 = 75 %.\nPuffer = verfügbare Zeit − verplante Zeit. Es bleiben 8 − 6 = 2 Personenstunden frei.",
        },
        {
          title: "Wo entsteht der Konflikt?",
          body: "Personal, Technik und Wartungsfenster sind begrenzt. Hohe Auslastung soll den Betrieb wirtschaftlich machen. Bei Vollauslastung fehlen Reserven für technische Probleme, Personalausfall oder neue Störungen. Die Folge können Wartezeiten, eine längere Unterbrechung und verletzte SLA sein.",
        },
        {
          title: "Wie bleibt das Team handlungsfähig?",
          body: "Plane realistische Puffer ein. Priorisiere gleichzeitige Aufgaben nach Dringlichkeit und Auswirkung. Eine Eskalationsregel bestimmt, wann wer zusätzliche Hilfe holt oder Entscheidungen übernimmt. Trenne Kapazitäten für Projekte und Incidents (Störungen). Standardisiere Wartungen und dokumentiere die Planung für alle Beteiligten.",
        },
      ],
      summary:
        "Die Ziele konkurrieren dauerhaft. Eine robuste Planung sucht einen tragfähigen Kompromiss zwischen wirtschaftlicher Auslastung, Systemstabilität und kurzen Zeiten.",
      cards: [
        [
          "Dilemma der Ablaufplanung",
          "Maximale Auslastung lässt kaum Reserven für Störungen. Kurze Durchlauf-, Reaktions- und Ausfallzeiten erfordern Spielraum.",
        ],
        [
          "SLA",
          "Service Level Agreement. Vereinbarung über messbare Leistungen wie Reaktionszeit und Verfügbarkeit.",
        ],
        [
          "Kapazitätsauslastung",
          "Anteil der verfügbaren Kapazität, der belegt ist. Bei acht von zehn verplanten Stunden beträgt er 80 %.",
        ],
        ["Pufferzeit", "Zeitreserve, um Unvorhergesehenes aufzufangen."],
        [
          "Reaktionszeit oder Durchlaufzeit?",
          "Die Reaktionszeit endet mit der vereinbarten ersten Reaktion. Die Durchlaufzeit endet mit dem Abschluss des Vorgangs.",
        ],
        ["Ausfallzeit", "Zeitraum, in dem das System nicht verfügbar ist."],
        [
          "Eskalation",
          "Nach festgelegten Auslösern wird zusätzliche Unterstützung oder eine höhere Entscheidungsebene eingeschaltet.",
        ],
      ],
      questions: [
        task(
          "capacity-times",
          "S. 4 · Zusatzübung",
          "Ein Ausfall beginnt mit der Meldung um 01.00 Uhr. Erste Reaktion um 01.05 Uhr, Betrieb ab 01.25 Uhr, Abschluss um 01.40 Uhr. Was misst du?",
          [times[1], times[2], times[0]],
          "Die erste Reaktion beendet die Reaktionszeit. Mit dem Wiederanlauf endet die Ausfallzeit. Die Durchlaufzeit umfasst auch die letzten 15 Minuten bis zum Abschluss.",
          {
            type: "match",
            options: times,
            rows: ["5 Minuten", "25 Minuten", "40 Minuten"],
          },
        ),
        task(
          "capacity-full",
          "S. 4 · Zusatzübung",
          "Bei 100 % geplanter Auslastung ist die kürzeste Durchlaufzeit auch bei Störungen garantiert.",
          ["Falsch"],
          "Volle Belegung lässt keine freie Kapazität. Ein zusätzlicher Incident verdrängt geplante Arbeit oder muss warten.",
          { type: "boolean", options: binary, level: 1 },
        ),
        task(
          "capacity-calc",
          "S. 4 · Eigene Modellrechnung",
          "Ein Team verfügt über 20 Personenstunden. 17 sind verplant. Trage beide Ergebnisse als ganze Zahlen ohne Einheiten ein.",
          ["85", "3"],
          "17 geteilt durch 20 ergibt 0,85, also 85 %. 20 minus 17 ergibt 3 Personenstunden Reserve.",
          {
            transfer: true,
            type: "gap",
            rows: ["Auslastung in Prozent", "Freie Personenstunden"],
          },
        ),
        task(
          "capacity-incident",
          "S. 4 · 2.3 · Lösung aus dem Blatt, Beispiel ergänzt",
          "Ein nächtlicher Serverumzug bindet das ganze Team. Ein wichtiger Dienst fällt aus. Welche beiden Ziele konkurrieren? Erkläre die Folgen für Wartung und SLA. Nenne zwei Maßnahmen und begründe, warum der Konflikt trotzdem bleibt.",
          [
            "Kapazitäten und beide Ziele benannt",
            "Konsequenzen für Wartung und SLA erklärt",
            "Mindestens zwei wirksame Maßnahmen vorgeschlagen",
            "Bleibenden Zielkonflikt erläutert",
          ],
          "Volle Belegung spart geplante Leerlaufzeit, lässt aber keinen Puffer. Wartung oder Entstörung verzögern sich, sodass SLA gefährdet sind. Priorisiere den Ausfall nach Auswirkungen und eskaliere früh. Halte künftig Störungskapazität frei. Die Reserve senkt die planbare Auslastung, der Zielkonflikt bleibt.",
          { type: "case", level: 3 },
        ),
        task(
          "capacity-transfer",
          "S. 4 · 2.3 · Eigener Lösungsvorschlag",
          "Übertrage das Dilemma auf deinen Ausbildungsbetrieb oder ein erfundenes Team. Nenne Engpass, Störung, Priorität und eine vertretbare Reserve.",
          [
            "Konkrete knappe Ressource",
            "Ungeplante Aufgabe mit Auswirkung",
            "Priorisierung und Reserve begründet",
          ],
          "Ein Entwicklungsteam verplant alle Stunden für neue Funktionen. Ein dringender Produktionsfehler verschiebt die Lieferung. Eine rotierende Bereitschaft reserviert Zeit für schwere Störungen. Weniger Funktionen pro Woche können so verlässlichere Reaktionszeiten ermöglichen.",
          { transfer: true },
        ),
      ],
    },
  ],
};
const groups = ["Führungsprozess", "Kernprozess", "Unterstützungsprozess"];
const phases = ["Eingabe", "Aktivitäten", "Ergebnis"];
const [offer, plan, solve, operate, care] = [
  "Angebot erstellen",
  "Projekt planen",
  "Lösung entwickeln",
  "Service betreiben",
  "Kunden betreuen",
];
const chain = [
  "Kunden beraten",
  offer,
  "Vertrag abschließen",
  plan,
  "Hardware beschaffen und Lösung entwickeln",
  "System implementieren",
  operate,
  care,
];
export const c3: Chapter = {
  id: "c3",
  title: "Prozesse und Wertschöpfungskettendiagramme",
  lessons: [
    {
      id: "flow-iso",
      title: "Vom Eingang zum Ergebnis",
      goal: "Ich kann einen Prozess im Sinne des Qualitätsmanagements definieren und seine Bestandteile benennen.",
      sections: [
        {
          title: "Warum Abläufe beschreiben?",
          body: "Bei DataSol fehlte die Transparenz an einer Schnittstelle. Beim Wartungsdienst konkurrierten knappe Ressourcen. Beide Fälle zeigen, warum Teams Tätigkeiten gemeinsam planen, ausführen und kontrollieren müssen.",
        },
        {
          title: "Prozessbegriff im Kontext der ISO 9001",
          body: "Zusammenhängende oder sich gegenseitig beeinflussende Tätigkeiten nutzen Eingaben, um ein beabsichtigtes Ergebnis zu erzielen. Ein standardisierter Ablauf macht die Leistung wiederholbar und unterstützt die Unternehmensziele. Das ist eine sinngemäße Lernfassung zum prozessorientierten Qualitätsmanagement.",
        },
        {
          title: "Beispiel · Angebot erstellen",
          body: "Eingabe → Kundenanforderungen und Kostensätze. Aktivitäten → Leistungsumfang bestimmen, Aufwand berechnen und Angebot dokumentieren. Ergebnis → ein Angebot, das die Grundlage für den Vertragsabschluss bilden kann.",
        },
      ],
      summary:
        "Beschreibe, was in den Prozess eingeht, welche Aktivitäten zusammenwirken und welches Ergebnis entstehen soll.",
      cards: [
        [
          "Prozess",
          "Verknüpfte Tätigkeiten nutzen Eingaben, um ein beabsichtigtes Ergebnis zu erzeugen.",
        ],
        [
          "Wie hängen zwei Prozesse zusammen?",
          "Das Ergebnis des einen Prozesses kann zur Eingabe des nächsten werden.",
        ],
        [
          "Standardisierung",
          "Für wiederkehrende Arbeit wird ein gemeinsames Vorgehen festgelegt. Dadurch lassen sich Ergebnisse vergleichen und Abläufe verbessern.",
        ],
      ],
      questions: [
        task(
          "flow-definition",
          "S. 5 · 3.1 · Lösung aus dem Blatt, sinngemäß",
          "Formuliere eine Prozessdefinition im Kontext von ISO 9001 und verbinde sie mit dem Unternehmensziel.",
          [
            "Eingaben benannt",
            "Verknüpfte Tätigkeiten beschrieben",
            "Beabsichtigtes Ergebnis und Beitrag zum Ziel erklärt",
          ],
          "Ein Prozess umfasst zusammenwirkende Aktivitäten, die Eingaben nutzen und ein beabsichtigtes Ergebnis hervorbringen. Ein standardisiertes Vorgehen ermöglicht etwa die zuverlässige Erbringung einer vereinbarten Leistung.",
        ),
        task(
          "flow-io",
          "S. 5 · Zusatzübung",
          "Ordne die Beispiele aus dem Support ein.",
          [phases[1], phases[2], phases[0]],
          "Die Meldung stößt die Arbeit an. Diagnose und Behebung sind Tätigkeiten. Der wiederhergestellte Dienst ist das gewünschte Ergebnis.",
          {
            type: "match",
            rows: [
              "Fehler untersuchen und beheben",
              "Dienst wieder verfügbar",
              "Störungsmeldung",
            ],
            options: phases,
            level: 1,
          },
        ),
        task(
          "flow-link",
          "S. 5–6 · Zusatzübung",
          "Welche Ausgabe der Angebotsphase kann unmittelbar als Eingabe für den Vertragsabschluss dienen?",
          ["Das ausgearbeitete Angebot"],
          "Das fertige Angebot beschreibt die Leistungen und Konditionen, die vereinbart werden können.",
          {
            type: "single",
            options: [
              "Die Liste der Urlaubsvertretungen",
              "Das ausgearbeitete Angebot",
              "Ein abgeschlossener Wartungsbericht",
            ],
          },
        ),
      ],
    },
    {
      id: "flow-types",
      title: "Drei Prozesskategorien",
      goal: "Ich kann Führungs-, Kern- und Unterstützungsprozesse unterscheiden und ihren Beitrag zur Wertschöpfung begründen.",
      sections: [
        {
          title: "Führung gibt die Richtung vor",
          body: "Führungsprozesse oder Managementprozesse planen, steuern und überwachen. Strategische Unternehmenssteuerung und Qualitätsmanagement setzen den Rahmen für die anderen Aktivitäten.",
        },
        {
          title: "Kernprozesse erzeugen Kundennutzen",
          body: "Hier entsteht direkt die Leistung, für die der Markt zahlt. Bei DataSol sind das die Entwicklung der Parkhaussoftware, der Vertrieb und die Auftragsabwicklung.",
        },
        {
          title: "Unterstützung schafft Voraussetzungen",
          body: "Supportprozesse ermöglichen den Kernprozess, ohne selbst unmittelbar Erlös zu erzielen. Dazu gehören die Urlaubsplanung im Personalbereich, interne IT-Wartung und Buchhaltung. Verkauft ein Unternehmen IT-Wartung als Dienstleistung, ist dieselbe Tätigkeit dort Teil eines Kernprozesses.",
        },
        {
          title: "Der verlorene Auftrag",
          body: "Fehlende Vertretung in der Personalplanung → stockende Auftragsabwicklung → Rücktritt des Kunden → Umsatzverlust. Die organisatorische Ursache und der gestörte wertschöpfende Prozess liegen hier in verschiedenen Kategorien.",
        },
      ],
      summary:
        "Die Rolle für das Geschäftsmodell entscheidet. Wer steuert, wer schafft direkten Kundennutzen und wer ermöglicht diese Arbeit?",
      cards: [
        [
          "Führungsprozess",
          "Plant, steuert und überwacht. Beispiel ist die strategische Ausrichtung des Unternehmens.",
        ],
        [
          "Kernprozess",
          "Erzeugt unmittelbar Nutzen für zahlende Kunden. Bei DataSol zählt dazu die Auftragsabwicklung.",
        ],
        [
          "Unterstützungsprozess",
          "Ermöglicht die Kernleistung. Beispiel ist das Personalmanagement mit der Vertretungsplanung.",
        ],
      ],
      questions: [
        task(
          "flow-class",
          "S. 5 · 3.2 · Lösung aus dem Blatt",
          "Ordne den Beitrag und die Beispiele den drei Kategorien zu.",
          [0, 2, 1, 1, 0, 2].map((i) => groups[i]),
          "Führung setzt den Rahmen. Die Kernleistung schafft unmittelbar Kundennutzen. Interne Dienste sichern die Voraussetzungen.",
          {
            type: "table",
            options: groups,
            rows: [
              "Strategie planen und überwachen",
              "Arbeit intern ermöglichen, ohne direkt Erlös zu erzielen",
              "Unmittelbar verkäuflichen Kundennutzen erzeugen",
              "Parkhaussoftware entwickeln und Aufträge abwickeln",
              "Unternehmensweites Qualitätsmanagement steuern",
              "Urlaub planen, interne IT warten und Bücher führen",
            ],
          },
        ),
        task(
          "flow-own",
          "S. 5 · 3.2 · Lösung aus dem Blatt",
          "DataSol entwickelt und verkauft Parkhaussoftware. Erkläre den Nutzen von Führungs-, Kern- und Unterstützungsprozessen und nenne jeweils ein Beispiel für DataSol.",
          [
            "Führung mit Nutzen und Beispiel",
            "Kernprozess mit Nutzen und Beispiel",
            "Unterstützung mit Nutzen und Beispiel",
          ],
          "Die Geschäftsleitung steuert die Ausrichtung und gibt Orientierung. Die Entwicklung schafft mit der Parkhaussoftware direkten Kundennutzen. Die Personalverwaltung sichert mit Vertretungen die Lieferfähigkeit.",
        ),
        task(
          "flow-sale",
          "S. 5 · 3.3 · Lösung aus dem Blatt",
          "In welcher Kategorie stockt die Abwicklung des Serviceauftrags und in welcher liegt die Lücke in der Urlaubsplanung?",
          [groups[1], groups[2]],
          "Die Auftragsabwicklung gehört zur Kernleistung. Das Personalmanagement sollte sie durch eine funktionierende Vertretungsregel absichern.",
          {
            type: "match",
            options: groups,
            rows: ["Gestörte Auftragsabwicklung", "Fehlende Vertretungsregel"],
          },
        ),
        task(
          "flow-loss",
          "S. 5 · 3.3 · Lösung aus dem Blatt",
          "Erkläre am verlorenen Servicevertrag, wie eine Lücke in der Personalplanung den Kernprozess und den Umsatz von DataSol beeinflusst.",
          [
            "Fehlende Vertretung als Ursache benannt",
            "Blockierte Auftragsabwicklung eingeordnet",
            "Rücktritt und Umsatzverlust erklärt",
          ],
          "Die Personalplanung sicherte die Vertretung nicht ab. Deshalb kam der Kernprozess Auftragsabwicklung zum Stillstand. Der Kunde trat wegen des verpassten Termins zurück und der geplante Umsatz entfiel.",
          { type: "case", level: 3, context: incident },
        ),
      ],
    },
    {
      id: "flow-wkd",
      title: "Die Prozesslandkarte lesen",
      goal: "Ich kann parallele, aufeinanderfolgende und untergeordnete Prozesse in einem WKD erkennen.",
      sections: [
        {
          title: "Wertschöpfungskettendiagramm (WKD)",
          body: "Die Prozesslandkarte zeigt die wichtigsten Geschäftsprozesse, ihre Zusammenhänge und ihren Beitrag zur Wertschöpfung. Michael E. Porter zerlegte Unternehmen in Aktivitäten, um Wettbewerbsvorteile zu untersuchen. Die Übersicht reduziert Komplexität und unterstützt strategische Entscheidungen über das Gesamtsystem.",
        },
        {
          title: "Die drei Bereiche der DataSol-Landkarte",
          body: "Das Management umfasst Politik und Strategie, Finanzen und Controlling, Werte und Grundsätze der Unternehmensführung (Corporate Governance) sowie Daten-, Umwelt- und Arbeitsschutz. Im Kern stehen Leistungserbringung, Produktentwicklung und Managed Services. Rechnungswesen, IT-Infrastruktur, Personalmanagement sowie Vertrags- und Lizenzverwaltung unterstützen diese Arbeit.",
        },
        {
          title: "Leistungserbringung im Detail",
          body: "Das Plus in der Vorlage öffnet eine tiefere Ebene. Folge den Verbindungen. Nach der Projektplanung können Hardwarebeschaffung und Lösungsentwicklung parallel laufen. Beide führen zur Implementierung. Eine solche Übersicht zeigt die logische Folge. Genaue Bedingungen lassen sich anschließend mit ePK und BPMN beschreiben.",
          graph: delivery,
        },
        {
          title: "Teilprozesse · Angebot und Projekt",
          body: "Zum Angebot gehören Leistungsumfang definieren, Aufwand kalkulieren und Angebot dokumentieren. Zur Projektplanung gehören Projektauftrag anlegen, Ressourcen zuweisen und Terminplan erstellen. In der Karte hängen diese Teilprozesse unter ihrem Hauptprozess.",
        },
        {
          title: "Teilprozesse · Entwicklung, Betrieb und Betreuung",
          body: "Die Lösungsentwicklung umfasst Softwarekonfiguration, Einrichtung der Schnittstellen und Tests. Im Servicebetrieb erfasst das Team Tickets, bearbeitet Incidents und überwacht die SLA. Zur Kundenbetreuung gehören Feedback und Service-Reviews, also gemeinsame Auswertungen der Leistung.",
        },
      ],
      summary:
        "Eine Abfolge verbindet aufeinanderfolgende Prozesse, parallele Zweige können zugleich laufen und die Unterordnung zeigt Bestandteile eines Hauptprozesses.",
      cards: [
        [
          "WKD",
          "Wertschöpfungskettendiagramm oder Prozesslandkarte. Zeigt wesentliche Prozesse und deren Beitrag zur Wertschöpfung im Überblick.",
        ],
        [
          "Porters Grundidee",
          "Ein Unternehmen in Aktivitäten zerlegen, um Quellen für Wettbewerbsvorteile zu erkennen.",
        ],
        [
          "Parallel im DataSol-WKD",
          "Nach der Planung können die Teams Hardware beschaffen und die Lösung entwickeln.",
        ],
        [
          "Beispiel für einen Teilprozess",
          "Das Überwachen der SLA gehört zum Servicebetrieb.",
        ],
      ],
      questions: [
        task(
          "wkd-name",
          "S. 6 · 3.4 · Lösung aus dem Blatt",
          "Wie heißt das Wertschöpfungskettendiagramm im Blatt noch?",
          ["Prozesslandkarte"],
          "Die Karte zeigt die wichtigsten Geschäftsprozesse und deren Zusammenspiel bei der Wertschöpfung.",
          {
            type: "single",
            options: ["Organigramm", "Prozesslandkarte", "Vertretungsplan"],
            level: 1,
          },
        ),
        task(
          "wkd-purpose",
          "S. 6–7 · 3.4 · Lösung aus dem Blatt und Zusatzfrage",
          "Erkläre das WKD mit seinem zweiten Namen und begründe den strategischen Nutzen im Sinne Porters.",
          [
            "Beide Namen verwendet",
            "Zusammenhänge und Beitrag zur Wertschöpfung erläutert",
            "Aktivitäten mit Wettbewerbsvorteilen verknüpft",
          ],
          "Ein Wertschöpfungskettendiagramm, auch Prozesslandkarte, zeigt zentrale Geschäftsprozesse und ihre Beiträge im Gesamtzusammenhang. Durch die Zerlegung in Aktivitäten lassen sich mögliche Wettbewerbsvorteile untersuchen.",
        ),
        task(
          "wkd-parallel",
          "S. 6–7 · 3.5a · Eigener Lösungsvorschlag",
          "Welche zwei Hauptprozesse können unmittelbar nach der Projektplanung parallel laufen?",
          ["Hardware beschaffen", solve],
          "Von der Projektplanung führen zwei Wege weiter. Sie treffen vor der Implementierung wieder zusammen.",
          {
            type: "multi",
            graph: delivery,
            options: [
              solve,
              "Vertrag abschließen",
              "Hardware beschaffen",
              operate,
            ],
          },
        ),
        task(
          "wkd-follow",
          "S. 6–7 · 3.5b · Eigener Lösungsvorschlag",
          "Lies die DataSol-Prozesslandkarte von der Beratung bis zur Betreuung. Ordne die Schritte und fasse die beiden parallelen Wege als einen Schritt auf.",
          chain,
          "Nach Beratung und Angebot kommt der Vertragsabschluss. Auf Planung und parallele Umsetzung folgen Implementierung, Servicebetrieb und Betreuung.",
          {
            type: "sort",
            graph: delivery,
            options: [3, 0, 6, 1, 4, 7, 5, 2].map((i) => chain[i]),
            level: 3,
          },
        ),
        task(
          "wkd-sub",
          "S. 6–7 · 3.5c · Eigener Lösungsvorschlag",
          "Verbinde die Teilprozesse mit den passenden Hauptprozessen.",
          [solve, offer, care, plan, operate],
          "Die untergeordneten Tätigkeiten konkretisieren einen größeren Schritt. Zum Beispiel ermittelt das Team den Aufwand, um das Angebot zu erstellen.",
          {
            type: "connect",
            graph: delivery,
            options: [offer, plan, solve, operate, care],
            rows: [
              "Schnittstellen einrichten",
              "Aufwand kalkulieren",
              "Service-Review durchführen",
              "Ressourcen zuweisen",
              "SLA überwachen",
            ],
          },
        ),
        task(
          "wkd-read",
          "S. 7 · 3.5a–c · Eigener Lösungsvorschlag",
          "Lies die Karte und nenne ein paralleles Paar, zwei direkt aufeinanderfolgende Hauptprozesse und einen Teilprozess mit seinem Hauptprozess.",
          [
            "Zwei parallele Hauptprozesse",
            "Zwei direkt aufeinanderfolgende Hauptprozesse",
            "Teilprozess mit übergeordnetem Hauptprozess",
          ],
          "Hardware beschaffen und Lösung entwickeln laufen parallel. Auf das Erstellen des Angebots folgt der Vertragsabschluss. Tickets zu erfassen gehört zum Servicebetrieb. Andere korrekte Paare sind möglich.",
          { graph: delivery },
        ),
      ],
    },
  ],
};
const levels = ["Normative Ebene", "Strategische Ebene", "Operative Ebene"];
const benefits = [
  "Höhere Qualität",
  "Kürzere Bearbeitungszeit",
  "Geringere Kosten",
  "Mehr Transparenz",
  "Höhere Kundenzufriedenheit",
];
export const c6: Chapter = {
  id: "c6",
  title: "Prozessmanagement",
  lessons: [
    {
      id: "pm-levels",
      title: "Vom Leitbild zum Prozessziel",
      goal: "Ich kann Prozessmanagement definieren und normative, strategische und operative Ziele unterscheiden.",
      sections: [
        {
          title: "Wer behält den gesamten Ablauf im Blick?",
          body: "Prozessmanagement umfasst die Planung, Organisation und Kontrolle von Prozessen, um sie zielgerichtet zu steuern und laufend zu verbessern. Im Sinne des Qualitätsmanagements nach ISO 9001 zählt die Zusammenarbeit vom Auslöser bis zum Ergebnis über Abteilungsgrenzen hinweg.",
        },
        {
          title: "1 · Normative Ebene",
          body: "Leitbild und übergeordnete Unternehmensziele geben die grundsätzliche Orientierung vor. Beispiel für DataSol. Wir wollen ein verlässlicher Partner für Parkhausbetreiber sein.",
        },
        {
          title: "2 · Strategische Ebene",
          body: "Die Unternehmensstrategie übersetzt das Leitbild in langfristige strategische Ziele. DataSol könnte einen standortübergreifend verlässlichen Service aufbauen und so die Kundenbindung erhöhen.",
        },
        {
          title: "3 · Operative Ebene",
          body: "Das Prozessmanagement legt konkrete Prozessziele für den Alltag fest. Ein frei gewähltes Beispiel wäre, dass jedes neu eingegangene Ticket innerhalb von 30 Minuten einer zuständigen Rolle zugeteilt wird.",
        },
      ],
      summary:
        "Leitbild → Unternehmensstrategie → Prozessmanagement. Jede Ebene übersetzt die Orientierung der vorherigen in konkretere Ziele.",
      cards: [
        [
          "Prozessmanagement",
          "Planerische, organisatorische und kontrollierende Maßnahmen zur zielgerichteten Steuerung und kontinuierlichen Verbesserung von Prozessen.",
        ],
        [
          "Normative Ebene",
          "Leitbild und übergeordnete Unternehmensziele geben die grundlegende Orientierung.",
        ],
        [
          "Strategische Ebene",
          "Unternehmensstrategie und strategische Ziele beschreiben den langfristigen Weg.",
        ],
        [
          "Operative Ebene",
          "Prozessmanagement und konkrete Prozessziele steuern die tägliche Arbeit.",
        ],
      ],
      questions: [
        task(
          "pm-map",
          "S. 16 · Zusatzübung zur Pyramide",
          "Ordne die drei Bestandteile der Zielpyramide zu.",
          [levels[2], levels[0], levels[1]],
          "Das Leitbild gibt Orientierung, die Strategie konkretisiert den Weg und Prozessziele steuern den Alltag.",
          {
            type: "match",
            rows: [
              "Prozessmanagement und Prozessziele",
              "Leitbild und Unternehmensziele",
              "Unternehmensstrategie und strategische Ziele",
            ],
            options: levels,
            level: 1,
          },
        ),
        task(
          "pm-which",
          "S. 16 · Zusatzübung",
          "Welche Vorgabe ist ein unmittelbar überprüfbares operatives Prozessziel?",
          [
            "Alle neuen Tickets erhalten innerhalb von 30 Minuten eine zuständige Rolle.",
          ],
          "Vorgang und Frist sind eindeutig messbar. Die 30 Minuten sind ein Lernbeispiel.",
          {
            type: "single",
            options: [
              "Wir stehen für Verlässlichkeit.",
              "Wir bauen unsere Marktposition langfristig aus.",
              "Alle neuen Tickets erhalten innerhalb von 30 Minuten eine zuständige Rolle.",
            ],
          },
        ),
        task(
          "pm-whole",
          "S. 16 · Zusatzübung",
          "Es genügt, wenn jede Abteilung ihre eigene Arbeit optimiert. Übergaben gehören nicht zum Prozessmanagement.",
          ["Falsch"],
          "Gerade an der Schnittstelle zwischen Vertrieb und Bearbeitung ging der Auftrag verloren. Daher zählt das Ergebnis des gesamten Ablaufs.",
          { type: "boolean", options: binary },
        ),
        task(
          "pm-define",
          "S. 16 · Zusätzliche Transferfrage",
          "Erkläre Prozessmanagement und leite aus einem Leitbild ein strategisches sowie ein operatives Ziel ab.",
          [
            "Planung, Organisation und Kontrolle erklärt",
            "Abteilungsübergreifende Verbesserung beschrieben",
            "Drei stimmige Zielebenen gebildet",
          ],
          "Prozessmanagement plant, organisiert und kontrolliert Abläufe vom Auslöser bis zum Ergebnis, um sie regelmäßig zu verbessern. Aus dem Leitbild eines verlässlichen Partners kann die Strategie eines einheitlichen Service folgen. Im Alltag erhält jedes Ticket innerhalb einer definierten Frist eine zuständige Rolle.",
          { transfer: true },
        ),
      ],
    },
    {
      id: "pm-value",
      title: "Verbesserungen nachweisen",
      goal: "Ich kann fünf konkrete Vorteile für DataSol begründen und die Wirkung einer Maßnahme überprüfen.",
      sections: [
        {
          title: "Vier Hebel und die Kundensicht",
          body: "Qualität heißt weniger Fehler und zuverlässige Ergebnisse. Kürzere Bearbeitungszeiten bringen Anfragen und Aufträge schneller ans Ziel. Weniger Doppelarbeit, Wartezeiten und überflüssige Schritte senken Kosten. Transparenz macht Zuständigkeiten und Bearbeitungsstände sichtbar. Verlässliche Zusagen und Auskünfte erhöhen die Kundenzufriedenheit.",
        },
        {
          title: "Vom Modell zur Verbesserung",
          body: "Ein WKD zeigt, wo im Unternehmen ein Problem wirkt. ePK und BPMN zeigen im Detail, an welcher Übergabe etwas stockt. Der Ist-Ablauf beschreibt die Arbeit, wie sie heute tatsächlich stattfindet. Das Team erfasst diesen Ablauf, legt ein Ziel fest, ändert den Prozess, prüft die Wirkung und passt ihn erneut an.",
        },
        {
          title: "Beispiel · Die Übergabe messen",
          body: "DataSol könnte vor und nach Einführung des Vertretungsplans den Anteil überfälliger Aufträge im Urlaub vergleichen. Bleiben die Zahlen hoch, prüft das Team, ob die Vertretung Zugriff hat und den Auftrag bestätigt. So kann das Unternehmen auch bei wachsender Nachfrage verlässlich arbeiten.",
        },
      ],
      summary:
        "Begründe jeden Vorteil mit einem konkreten Problem und der Wirkung einer Änderung. Kontinuierliche Verbesserung fördert Qualität, Wirtschaftlichkeit, Kundenzufriedenheit und nachhaltiges Wachstum.",
      cards: [
        [
          "Fünf Nutzenbereiche für DataSol",
          "Qualität, Bearbeitungszeit, Kosten, Transparenz und Kundenzufriedenheit.",
        ],
        [
          "Wie überprüft man eine Verbesserung?",
          "Ein Ziel und eine passende Messgröße wählen. Vergleichbare Zeiträume vor und nach der Änderung auswerten und bei Bedarf nachsteuern.",
        ],
        [
          "Warum Prozesse modellieren?",
          "Damit alle Beteiligten denselben Ablauf analysieren, Schwachstellen erkennen und gemeinsam verbessern können.",
        ],
      ],
      questions: [
        task(
          "pm-benefits",
          "S. 16–17 · Zusatzübung zu 6.1",
          "Ordne jeder Beobachtung den direkt gemessenen Nutzen zu.",
          [2, 0, 4, 3, 1].map((i) => benefits[i]),
          "Ein besserer Prozess kann mehrere Ziele zugleich fördern. Hier entscheidet, was konkret beobachtet wurde.",
          {
            type: "table",
            options: benefits,
            rows: [
              "Die Ausgaben für doppelte Kalkulationen sinken.",
              "Die Fehlerquote bei Angeboten fällt.",
              "Kunden bewerten den Service besser.",
              "Für jedes Ticket sind Status und Zuständigkeit sichtbar.",
              "Die Zeit bis zum Abschluss der Anfrage sinkt.",
            ],
          },
        ),
        task(
          "pm-loop",
          "S. 16 · Zusatzübung",
          "Bringe diese beispielhafte Verbesserungsrunde in eine sinnvolle Reihenfolge.",
          [
            "Ist-Ablauf erfassen",
            "Ziel aus dem Befund ableiten",
            "Geplante Änderung umsetzen",
            "Wirkung der Änderung prüfen",
            "Auf Basis der Prüfung nachsteuern",
          ],
          "Die Analyse liefert den Ausgangspunkt. Erst die Wirkungskontrolle zeigt, ob weitere Anpassungen nötig sind.",
          {
            type: "sort",
            options: [
              "Geplante Änderung umsetzen",
              "Ist-Ablauf erfassen",
              "Wirkung der Änderung prüfen",
              "Auf Basis der Prüfung nachsteuern",
              "Ziel aus dem Befund ableiten",
            ],
          },
        ),
        task(
          "pm-transfer",
          "S. 17 · 6.1 · Eigener Lösungsvorschlag",
          "Formuliere mindestens fünf Vorteile professionellen Prozessmanagements. Begründe jeden Vorteil mit einem Problem von DataSol und einer passenden Änderung.",
          [
            "Vorteil 1 mit Fallbezug und Begründung",
            "Vorteil 2 mit Fallbezug und Begründung",
            "Vorteil 3 mit Fallbezug und Begründung",
            "Vorteil 4 mit Fallbezug und Begründung",
            "Vorteil 5 mit Fallbezug und Begründung",
          ],
          "1. Eine feste Vertretung sichert die Vertragserfüllung im Urlaub. 2. Die tägliche Kontrolle offener Tickets kürzt Liegezeiten. 3. Eindeutige Zuweisung vermeidet doppelte Kalkulationen und spart Kosten. 4. Ein zentraler Status macht den Bearbeitungsstand nachvollziehbar. 5. Einheitliche Auskünfte vermeiden Widersprüche und stärken das Vertrauen der Kunden.",
          {
            type: "case",
            level: 3,
            transfer: true,
            context:
              incident +
              " Außerdem kalkuliert das Team Angebote doppelt, lässt Tickets liegen und gibt widersprüchliche Auskünfte.",
          },
        ),
        task(
          "pm-verify",
          "S. 17 · Ergänzender Transfer",
          "Welche Kennzahl prüft besonders direkt, ob eine neue Vertretungsregel verpasste Fristen bei Abwesenheiten reduziert?",
          ["Anteil verspäteter Aufträge bei Abwesenheiten"],
          "Vergleiche den Anteil vor und nach Einführung der Regel bei ähnlichen Bedingungen. Die übrigen Größen zeigen keine Termintreue.",
          {
            transfer: true,
            type: "single",
            options: [
              "Zahl der Abteilungen",
              "Anteil verspäteter Aufträge bei Abwesenheiten",
              "Zahl der Prozessdiagramme",
            ],
          },
        ),
      ],
    },
  ],
};
