import type { Chapter, Graph, Q } from "./types";

// Stabile Knotenkennungen verbinden die Auswahl mit den Lücken im Bild.
type NodeDef = [string, string, string, number, number, string?];
const draw = (
  kind: Graph["kind"],
  defs: NodeDef[],
  ...paths: (string | Graph["edges"][number])[]
): Graph => ({
  kind,
  nodes: defs.map(([id, shape, label, row, col, lane]) => ({
    id,
    shape,
    label,
    row,
    col,
    lane,
  })),
  edges: paths.flatMap<Graph["edges"][number]>((p) => {
    if (typeof p !== "string") return [p];
    const ids = p.split(" ");
    return ids.slice(1).map((id, i) => [ids[i], id] as [string, string]);
  }),
});
const item = (
  id: string,
  source: string,
  type: Q["type"],
  prompt: string,
  answer: string[],
  why: string,
  extra: Partial<Q> = {},
): Q => ({ id, type, source, prompt, answer, why, ...extra });
const e = "S. 8–9 · Zusatzübung";
const a = "S. 10 · 4.1";
const b = "S. 11 · 4.2";
const c = "S. 12 · 4.3";
const m = "S. 13–14 · Zusatzübung";
const f = "S. 14 · 5.1";
const d = "S. 15 · 5.3";
const gates = ["AND", "OR", "XOR"];
const decision = draw(
  "epk",
  [
    ["s", "event", "Rechnung ist eingegangen", 0, 1],
    ["t", "function", "Fälligkeit prüfen", 1, 1],
    ["i", "info", "Rechnung", 1, 0],
    ["o", "org", "Buchhaltung", 1, 2],
    ["g", "xor", "", 2, 1],
    ["x", "event", "Zahlung ist fällig", 3, 0],
    ["y", "event", "Zahlung ist noch nicht fällig", 3, 2],
  ],
  "s t g x",
  "i t",
  "o t",
  "g y",
);

// 4.1. Die seitlichen Ressourcen der Vorlage werden zusätzlich im Text zugeordnet.
const service = draw(
  "epk",
  [
    ["u", "process", "Anfrage aufnehmen", 0, 2],
    ["s", "event", "Anwenderfrage liegt vor", 1, 2],
    ["t", "function", "Anwenderfrage einordnen", 2, 2],
    ["i", "info", "Issue-Tracking-System", 2, 1],
    ["o", "org", "First Level Support", 2, 3],
    ["g", "xor", "", 3, 2],
    ["h", "event", "Hilfe ist nötig", 4, 1],
    ["w", "event", "Änderung ist gewünscht", 4, 2],
    ["p", "event", "Passwort ist angefragt", 4, 4],
    ["r", "function", "Frage recherchieren", 5, 1],
    ["v", "function", "Wunsch weiterleiten", 5, 2],
    ["z", "function", "Passwort zurücksetzen", 5, 4],
    ["j", "event", "Recherche ist erfolgt", 6, 1],
    ["q", "event", "Wunsch ist weitergeleitet", 6, 2],
    ["n", "event", "Passwort ist zurückgesetzt", 6, 4],
    ["k", "function", "Hilfestellung geben", 7, 1],
    ["l", "and", "", 7, 2],
    ["x", "function", "Anwender informieren", 7, 4],
    ["aa", "event", "Hilfe ist erfolgt", 9, 1],
    ["ab", "process", "Änderung bearbeiten", 8, 3],
    ["ac", "event", "Anwender ist informiert", 9, 4],
    ["gg", "xor", "", 10, 2],
    ["dd", "function", "Anfrage dokumentieren", 11, 2],
    ["ee", "event", "Anfrage ist dokumentiert", 12, 2],
    ["kb", "info", "Knowledge Base", 5, 0],
    ["hand", "info", "Handbuch", 7, 0],
  ],
  "u s t g h r j k aa gg dd ee",
  "kb r",
  "hand k",
  "i t",
  "o t",
  "g w v q l gg",
  "l ab",
  "g p z n x ac gg",
);

// 4.2. Die Fachlogik wird wie im Arbeitsblatt mit zwei Prüfungspfaden gezeigt.
function order(part: "exam" | "test" | "result" | "send" | "solution") {
  const t = part === "exam" || part === "test",
    r = part === "exam" || part === "result",
    s = part === "exam" || part === "send";
  return draw(
    "epk",
    [
      ["start", "event", "Auftrag ist eingetroffen", 0, 2],
      ["take", "function", "Auftrag erfassen", 1, 2],
      ["sales", "org", "Vertrieb", 1, 3],
      ["doc", "info", "Auftrag", 1, 1],
      ["A", "event", t ? "A" : "Auftrag ist erfasst", 2, 2],
      ["B", t ? "unknown" : "and", t ? "B" : "", 3, 2],
      ["check", "function", "Kreditwürdigkeit prüfen", 4, 1],
      ["accounting", "org", "Buchhaltung", 4, 0],
      ["C", "function", t ? "C" : "Verfügbarkeit prüfen", 4, 3],
      ["stock", "org", "Lager", 4, 4],
      ["left", "xor", "", 5, 1],
      ["D", t ? "unknown" : "xor", t ? "D" : "", 5, 3],
      ["no", "event", "Kreditwürdigkeit unzureichend", 6, 0],
      ["yes", "event", "Kreditwürdigkeit in Ordnung", 6, 1],
      ["E", "event", r ? "E" : "Produkt verfügbar", 6, 3],
      ["F", "event", r ? "F" : "Produkt nicht verfügbar", 6, 4],
      ["salesAlert", "function", "Vertrieb benachrichtigen", 7, 0],
      ["salesDone", "event", "Vertrieb ist informiert", 8, 0],
      ["stockAlert", "function", "Beschaffung informieren", 7, 4],
      ["stockDone", "event", "Beschaffung ist informiert", 8, 4],
      ["G", r ? "unknown" : "and", r ? "G" : "", 7, 2],
      ["invoice", "function", "Rechnung erstellen", 8, 2],
      ["H", "org", r ? "H" : "Buchhaltung", 8, 3],
      ["out", "info", "Rechnung", 8, 1],
      ["I", "event", s ? "I" : "Rechnung ist erstellt", 9, 2],
      ["J", "info", s ? "J" : "Rechnung", 10, 1],
      ["K", "function", s ? "K" : "Ware mit Rechnung versenden", 10, 2],
      ["L", "org", s ? "L" : "Lager", 10, 3],
      ["M", "event", s ? "M" : "Ware und Rechnung sind versandt", 11, 2],
    ],
    "start take A B check left no salesAlert salesDone",
    "sales take",
    "doc take",
    "accounting check",
    "stock C",
    "B C D F stockAlert stockDone",
    "left yes G invoice I K M",
    "D E G",
    "H invoice",
    "invoice out",
    "J K",
    "L K",
  );
}

// 4.3. Kein Scan, sondern ein eigenes Modell mit den sechs Problemstellen.
function receipt(fixed = false) {
  const nodes: NodeDef[] = [
    ["A", "org", "Warenannahme", fixed ? 1 : 0, 0],
    ["B", "event", "Ware wird geliefert", 0, 2],
    ["C", "function", "Verpackung prüfen", 1, 2],
    ["D", "event", "Verpackung unbeschädigt", 3, 1],
    ["E", "event", "Verpackung beschädigt", 3, 3],
    ["F", "function", "Bestätigung des Frachtführers einholen", 4, 3],
    ["G", "info", "Lieferschein", 4, 4],
    ["H", "event", "Schaden bestätigt", 5, 3],
    ["I", "xor", "", 6, 2],
    ["J", "function", "Prüfung dokumentieren", 7, 2],
    ["K", "event", "Prüfung dokumentiert", 8, 2],
    ["L", "and", "", 9, 2],
    ["M", "function", "Menge prüfen", 10, 1],
    ["N", "function", "Qualität prüfen", 10, 3],
    ["O", "org", "Lager", 10, 0],
    ["P", "org", "Lager", 10, 4],
    ["Q", fixed ? "xor" : "or", "", 11, 1],
    ["R", fixed ? "xor" : "or", "", 11, 3],
    ["S", "event", "Lieferung unvollständig", 12, 0],
    ["T", "event", "Lieferung vollständig", 12, 1],
    ["U", "event", "Qualität in Ordnung", 12, 3],
    ["V", "event", "Qualität mangelhaft", 12, 4],
    ["W", "and", "", 13, 2],
    ["X", "function", "Mängelrüge senden (Menge)", 13, 0],
    ["Y", "function", "Mängelrüge senden (Qualität)", 13, 4],
    ["Z", "function", "Wareneingang erfassen", 14, 2],
    ["MA", "info", "Mängelrüge (Menge)", 13, 1],
    ["MB", "info", "Mängelrüge (Qualität)", 13, 3],
    ["EA", "event", "Rüge versandt", 14, 0],
    ["EB", "event", "Rüge versandt", 14, 4],
  ];
  if (fixed) {
    nodes.push(
      ["split", "xor", "", 2, 2],
      ["end", "event", "Eingang ist erfasst", 15, 2],
    );
  }
  return draw(
    "epk",
    nodes,
    fixed ? "A C" : "A B",
    fixed ? "B C split D I" : "B C D I",
    fixed ? "split E F H I" : "C E F H I",
    "G F",
    "I J K L M Q S X EA",
    "L N R V Y EB",
    "O M",
    "P N",
    "Q T W Z",
    "R U W",
    fixed ? "X MA" : "MA X",
    "Y MB",
    ...(fixed ? ["Z end"] : []),
  );
}
const badReceipt = receipt();
const mistakes = ["A", "C", "Q", "R", "MA", "Z"];
const fixes = [
  "Stelle der Prüffunktion zuordnen",
  "XOR vor die beiden Ergebnisse setzen",
  "OR durch XOR ersetzen",
  "Dokument als Ausgabe zeigen",
  "Ergebnisereignis ergänzen",
];
const correction =
  "Die Warenannahme führt die Prüfung aus. Beschädigt oder unbeschädigt, vollständig oder unvollständig und einwandfrei oder mangelhaft schließen sich jeweils gegenseitig aus. Beide Rügen werden hier als erzeugte Ausgaben gelesen. Auf die Erfassung folgt ihr Ergebnis.";

export const c4: Chapter = {
  id: "c4",
  title: "Ereignisgesteuerte Prozessketten (ePK)",
  lessons: [
    {
      id: "epk-shapes",
      title: "Ereignis, Funktion und Verantwortung",
      goal: "Ich kann die Bausteine einer erweiterten ePK lesen und ihre Verbindungen unterscheiden.",
      sections: [
        {
          title: "Vom Überblick zum einzelnen Schritt",
          body: "Die Prozesslandkarte zeigt, wie Bereiche zusammenwirken. Eine ereignisgesteuerte Prozesskette (ePK) zeigt die einzelnen Schritte und ihre Bedingungen. Bei DataSol klärt sie zum Beispiel, was nach der Weitergabe eines Auftrags passieren muss. In der erweiterten Form stehen auch Zuständigkeiten und benötigte Daten im Modell.",
        },
        {
          title: "Was ist passiert? Was ist zu tun?",
          body: "Das Sechseck steht für ein Ereignis. Ein Zustand ist eingetreten und löst etwas aus oder ist das Ergebnis einer Handlung. „Rechnung ist bezahlt“ ist ein Ereignis. Das abgerundete Rechteck steht für eine Funktion. Sie braucht Zeit und Ressourcen. Benenne die Tätigkeit mit Objekt und Verb im Infinitiv, etwa „Mahnung schreiben“. Der Satz „Mahnung ist geschrieben“ beschreibt dagegen einen Zustand. Ein Prozesswegweiser aus Rechteck und Ereignis verweist auf einen anderen Prozess.",
          graph: decision,
        },
        {
          title: "Die drei Verbindungstypen",
          body: "Folge dem durchgezogenen Kontrollflusspfeil möglichst von oben nach unten. Er zeigt mögliche Wege. Die einfache Linie ordnet einer Funktion eine Stelle oder ein Objekt zu. Die Organisationseinheit (Oval) steht auf gleicher Höhe wie ihre Funktion. Ein Informationsobjekt (Rechteck) steht für Daten. Der gestrichelte Informationspfeil zeigt, ob die Funktion Daten liest oder erzeugt. Daten gehören an Funktionen.",
        },
        {
          title: "Hinweis zur Zeichensprache",
          body: "S. 11–12 verwenden andere Stricharten als die Legende auf S. 8. Hier gilt durchgehend die Legende von S. 8. Für eine Analyse zählen vor allem die verbundenen Elemente und die Pfeilrichtung.",
        },
      ],
      cards: [
        [
          "Ereignis",
          "Zustand, der eine Funktion auslöst oder aus ihr hervorgeht. Symbol ist das Sechseck.",
        ],
        [
          "Funktion",
          "Aktive Tätigkeit mit Zeit- und Ressourcenbedarf im abgerundeten Rechteck.",
        ],
        [
          "Prozesswegweiser",
          "Verweis auf einen anderen Prozess oder Teilprozess.",
        ],
        [
          "Organisationseinheit",
          "Stelle, die für die Funktion zuständig ist. Sie wird seitlich mit einer Linie zugeordnet.",
        ],
        [
          "Informationsobjekt",
          "Daten oder Dokumente als Ein- oder Ausgabe einer Funktion.",
        ],
      ],
      questions: [
        item(
          "epk-symbol",
          e,
          "symbol",
          "Wofür steht das Sechseck „Rechnung ist eingegangen“?",
          ["Ereignis"],
          "Es hält fest, dass die Rechnung eingegangen ist. Erst das Prüfen ist eine Tätigkeit.",
          {
            options: [
              "Ereignis",
              "Funktion",
              "Organisationseinheit",
              "Informationsobjekt",
            ],
            graph: decision,
          },
        ),
        item(
          "epk-links",
          e,
          "match",
          "Ordne die drei Beziehungen ihrer Darstellung zu.",
          ["Kontrollfluss", "Informationsfluss", "Zuordnung"],
          "Die beiden Pfeile haben eine Richtung. Die einfache Linie verbindet eine Stelle mit ihrer Tätigkeit.",
          {
            rows: [
              "Abfolge der Schritte",
              "Daten werden eingelesen",
              "Buchhaltung ist zuständig",
            ],
            options: ["Zuordnung", "Kontrollfluss", "Informationsfluss"],
          },
        ),
        item(
          "epk-data",
          e,
          "multi",
          "Welche Beschriftungen eignen sich für Funktionen?",
          ["Mahnung schreiben", "Fälligkeit prüfen"],
          "Eine Funktion ist eine Handlung. „Rechnung ist bezahlt“ nennt ein Ergebnis, „Vertrieb“ eine Stelle.",
          {
            options: [
              "Mahnung schreiben",
              "Rechnung ist bezahlt",
              "Vertrieb",
              "Fälligkeit prüfen",
            ],
          },
        ),
        item(
          "epk-role",
          e,
          "boolean",
          "Eine Rechnung als Informationsobjekt darf direkt an das Ereignis „Rechnung liegt vor“ angeschlossen werden.",
          ["Falsch"],
          "Verbinde die Rechnung mit der Funktion, die sie auswertet oder erstellt.",
          { options: ["Richtig", "Falsch"] },
        ),
      ],
      summary:
        "Ereignisse beschreiben Zustände. Funktionen beschreiben Tätigkeiten. Seitlich stehen Zuständigkeiten und Daten.",
    },
    {
      id: "epk-logic",
      title: "Verzweigen und zusammenführen",
      goal: "Ich kann AND, OR und XOR einsetzen und unzulässige Verzweigungen begründen.",
      sections: [
        {
          title: "Die drei Modellierungsregeln",
          body: "Beginne und ende mit einem Ereignis. Wechsle auf jedem Kontrollpfad zwischen Ereignis und Funktion. Zwei Ereignisse oder zwei Funktionen dürfen nicht direkt aufeinanderfolgen. Setze beim Aufteilen (Split) und Zusammenführen (Join) einen Konnektor. Schließe zusammengehörige Verzweigungen im Unterrichtsmodell mit demselben Typ.",
        },
        {
          title: "Drei Arten der Verknüpfung",
          body: "AND (∧, UND) steht für alle Zweige. OR (∨, inklusives ODER) steht für einen oder mehrere. XOR (×, exklusives ODER) steht für genau einen. Nach „Fälligkeit prüfen“ ist etwa nur eines der beiden Ergebnisse möglich.",
          graph: decision,
        },
        {
          title: "Vier Leserichtungen aus der Übersicht auf S. 9",
          body: "Beispiel für einen Split und einen Join. Nach Eingang einer Bestellung müssen zwei Abteilungen unabhängig prüfen. Ein AND startet beide Prüfungen. Erst wenn beide Freigaben vorliegen, darf der nächste Schritt beginnen.\n\nEine Funktion kann über AND, OR oder XOR mehrere mögliche Ergebnisereignisse haben. Umgekehrt können mehrere auslösende Ereignisse vor einer Funktion stehen. Auch mehrere ausgeführte Funktionen können zu einem Ergebnis führen. Dabei gelten jeweils alle, mindestens eines oder genau eines. Die vierte Kombination ist eingeschränkt.",
        },
        {
          title: "Warum ein Ereignis nicht entscheidet",
          body: "Ein einzelnes Ereignis kann über AND alle folgenden Funktionen anstoßen. Ein OR- oder XOR-Split wäre hier unzulässig. Das passive Ereignis kann keine Wege auswählen. Dafür brauchst du eine prüfende Funktion. Ein XOR-Join nach mehreren alternativen Ereignissen bleibt erlaubt.",
        },
      ],
      cards: [
        [
          "AND in der ePK",
          "Alle Zweige werden aktiviert bzw. alle notwendigen Eingänge werden erwartet.",
        ],
        ["OR in der ePK", "Mindestens ein Zweig, mehrere sind möglich."],
        [
          "XOR in der ePK",
          "Genau eine Alternative. Ein passives Ereignis kann diese Auswahl nicht treffen.",
        ],
        [
          "Split und Join",
          "Ein Pfad teilt sich auf. Ein Join führt mehrere Pfade wieder zusammen.",
        ],
      ],
      questions: [
        item(
          "epk-combinations",
          e,
          "table",
          "Wähle die passenden Verknüpfungen.",
          ["AND", "OR", "XOR"],
          "Alle bedeutet AND. Wenn mehrere möglich sind, aber einer genügt, passt OR. Gegenseitig ausgeschlossene Alternativen brauchen XOR.",
          {
            rows: [
              "Alle drei Prüfungen erforderlich",
              "Mindestens eine von drei Kontaktarten",
              "Genau eines von drei Ergebnissen",
            ],
            options: gates,
          },
        ),
        item(
          "epk-allowed",
          e,
          "multi",
          "Welche Ausschnitte sind nach den Regeln des Blatts zulässig?",
          [
            "Ereignis → AND → zwei Funktionen",
            "Zwei alternative Ereignisse → XOR → Funktion",
            "Funktion → OR → mögliche Ereignisse",
          ],
          "AND löst alle Funktionen aus. XOR als Zusammenführung wählt keine neuen Wege. Nach einer Funktion sind auch alternative Ergebnisse möglich.",
          {
            level: 2,
            options: [
              "Ereignis → AND → zwei Funktionen",
              "Ereignis → OR → zwei Funktionen",
              "Zwei alternative Ereignisse → XOR → Funktion",
              "Ereignis → XOR → zwei Funktionen",
              "Funktion → OR → mögliche Ereignisse",
            ],
          },
        ),
        item(
          "epk-repair",
          e,
          "sort",
          "Das Team prüft ein eingegangenes Ticket und ist zuständig. Ordne nur diesen Pfad bis zur Zuweisung. Der alternative Pfad bleibt ausgeblendet.",
          [
            "Ticket ist eingegangen",
            "Zuständigkeit prüfen",
            "XOR",
            "Team ist zuständig",
            "Ticket zuweisen",
            "Ticket ist zugewiesen",
          ],
          "Erst die Prüffunktion liefert die Grundlage für die exklusive Verzweigung. Gezeigt wird nur einer der beiden Wege.",
          {
            options: [
              "Ticket zuweisen",
              "XOR",
              "Zuständigkeit prüfen",
              "Ticket ist eingegangen",
              "Ticket ist zugewiesen",
              "Team ist zuständig",
            ],
          },
        ),
      ],
      summary:
        "Prüfe erst, wer entscheidet, dann wie viele Wege aktiv sein können. Ein Ereignis kann alle Wege auslösen, aber keine Auswahl treffen.",
    },
    {
      id: "epk-service",
      title: "4.1 · Eine Kundenanfrage lesen",
      goal: "Ich kann eine Kundenanfrage vom Auslöser bis zur Dokumentation verfolgen.",
      sections: [
        {
          title: "Dem Kontrollfluss folgen",
          body: "Der Wegweiser oben verweist auf die Aufnahme der Anfrage. Der hier betrachtete Teilprozess beginnt mit einer Anwenderfrage (Service Request). Der First Level Support ordnet sie ein. Verfolge ab dem XOR den Pfad für Hilfe, Änderungswunsch oder Passwort. Das Modell ist eine eigene, gekürzte Zeichnung nach S. 10. Die seitlichen Angaben sind unten aufgeschlüsselt.",
          graph: service,
        },
        {
          title: "Wer nutzt welches Hilfsmittel?",
          body: "Der First Level Support nutzt das Issue-Tracking-System zum Einordnen, Weiterleiten von Änderungen, Zurücksetzen des Passworts und Dokumentieren. Für die Recherche dient die Knowledge Base, eine Wissensdatenbank. Beim Helfen stehen außerdem das Handbuch und der externe Anwender als Gesprächspartner bereit. Nach dem Zurücksetzen informiert der Support den Anwender.",
        },
        {
          title: "Was läuft wirklich parallel?",
          body: "Nach der Weiterleitung eines Änderungswunschs startet der AND-Konnektor die Bearbeitung im Folgeprozess und gibt den Weg zur Dokumentation frei. Die Dokumentation muss nicht auf die fachliche Umsetzung warten. Die drei Anfragearten sind dagegen Alternativen. Das XOR vor der Dokumentation wartet nur auf den jeweils gewählten Weg.",
        },
      ],
      cards: [
        [
          "Service Request",
          "Anwenderanfrage, die im Teilprozess vom First Level Support eingeordnet wird.",
        ],
        [
          "Issue-Tracking-System",
          "Verwaltet Anfragen und ihren Bearbeitungsstand.",
        ],
        [
          "Knowledge Base",
          "Sammlung von Wissen, die der Support bei der Recherche und beim Helfen nutzt.",
        ],
      ],
      questions: [
        item(
          "epk-41-1",
          a,
          "single",
          "Wer führt den betrachteten Teilprozess federführend aus?",
          ["First Level Support"],
          "Der externe Anwender wirkt beim Helfen mit. Die Zuständigkeit liegt durchgängig beim First Level Support.",
          {
            options: [
              "Vertrieb",
              "First Level Support",
              "Externer Anwender",
              "Buchhaltung",
            ],
            graph: service,
          },
        ),
        item(
          "epk-41-2",
          a,
          "multi",
          "Welche Dokumente und Systeme sind der Anfragebearbeitung zugeordnet?",
          ["Issue-Tracking-System", "Knowledge Base", "Handbuch"],
          "Das Ticketsystem begleitet den Vorgang. Zur Hilfe nutzt der Support Wissensdatenbank und Handbuch. Ein Anwender ist ein Beteiligter.",
          {
            graph: service,
            options: [
              "Knowledge Base",
              "Handbuch",
              "Lieferschein",
              "Issue-Tracking-System",
              "Externer Anwender",
            ],
          },
        ),
        item(
          "epk-41-3",
          a,
          "single",
          "Welches Ereignis löst den betrachteten Teilprozess aus?",
          ["Anwenderfrage liegt vor"],
          "Die vorherige Aufnahme wird über den Wegweiser verknüpft. Erst die vorliegende Frage ist das auslösende Ereignis.",
          {
            graph: service,
            options: [
              "Frage recherchieren",
              "Anwenderfrage liegt vor",
              "Anfrage aufnehmen",
              "Anfrage ist dokumentiert",
            ],
          },
        ),
        item(
          "epk-41-4",
          a,
          "single",
          "In welcher Funktion fällt die Entscheidung über die Anfrageart?",
          ["Anwenderfrage einordnen"],
          "Das anschließende XOR verteilt das Ergebnis der Einordnung auf genau einen Pfad.",
          {
            graph: service,
            options: [
              "Anfrage dokumentieren",
              "Passwort zurücksetzen",
              "Anwenderfrage einordnen",
              "XOR",
            ],
          },
        ),
        item(
          "epk-41-5",
          a,
          "multi",
          "Was bewirkt die parallele Bearbeitung im Änderungspfad?",
          [
            "Der Folgeprozess kann starten.",
            "Die Dokumentation muss nicht auf die Umsetzung warten.",
          ],
          "Nach der Weiterleitung werden Folgeprozess und Dokumentationsweg freigegeben. Das kann Wartezeit sparen, garantiert aber keine konkrete Zeitersparnis.",
          {
            level: 2,
            graph: service,
            options: [
              "Der Folgeprozess kann starten.",
              "Alle drei Anfragearten werden ausgeführt.",
              "Die Dokumentation muss nicht auf die Umsetzung warten.",
              "Jede Anfrage dauert nur halb so lang.",
            ],
          },
        ),
        item(
          "epk-41-6",
          a,
          "text",
          "Nenne zwei Vorteile dieser ePK gegenüber einer reinen Textbeschreibung und begründe sie am Beispiel.",
          [
            "Zwei konkrete Vorteile genannt",
            "Bezug zur dargestellten Anfrage hergestellt",
          ],
          "Man sieht am XOR sofort die drei alternativen Wege. Die seitlichen Zuordnungen zeigen außerdem direkt, wer zuständig ist und wann die Knowledge Base gebraucht wird.",
          { graph: service },
        ),
      ],
      summary:
        "Die Einordnung entscheidet über den Weg. Nur im Änderungspfad können Folgeprozess und Dokumentation parallel laufen.",
    },
    {
      id: "epk-orders",
      title: "4.2 · Aufträge bearbeiten",
      goal: "Ich kann die Auftragsbearbeitung mit Prüfungen, Ausnahmefällen und Versand vervollständigen.",
      sections: [
        {
          title: "Der Auftrag ist da",
          body: "Der Vertrieb erfasst den Auftrag. Danach prüft die Buchhaltung die Kreditwürdigkeit und das Lager die Verfügbarkeit. Beide Prüfungen sind erforderlich. Innerhalb jeder Prüfung sind die Ergebnisse wechselseitig ausgeschlossen.",
        },
        {
          title: "Nur zwei Freigaben erlauben den Versand",
          body: "Bei mangelnder Kreditwürdigkeit wird der Vertrieb verständigt. Fehlt das Produkt, benachrichtigt das Lager die Beschaffung. Nur wenn beides passt, erstellt die Buchhaltung die Rechnung. Das Lager verschickt sie mit dem Produkt an den Auftraggeber.",
          graph: order("solution"),
        },
        {
          title: "Grenze der Vorlage",
          body: "Fülle die vorgegebenen Lücken aus. Laut Auftrag ist keine Korrektur verlangt. Die Skizze auf S. 11 zeigt bei einer einzelnen negativen Prüfung keinen alternativen Abschluss für den anderen positiven Pfad. Der AND-Join kann dann nicht feuern. Ein ausführbares Modell müsste diesen Sonderfall zusätzlich regeln.",
        },
      ],
      cards: [
        [
          "Doppelte Prüfung",
          "Buchhaltung prüft die Kreditwürdigkeit, Lager die Produktverfügbarkeit. Beide starten über AND.",
        ],
        [
          "Versandfreigabe",
          "Kreditwürdigkeit und Verfügbarkeit müssen beide bestätigt sein. Dann erstellt die Buchhaltung die Rechnung und das Lager versendet.",
        ],
      ],
      questions: [
        item(
          "epk-42-a",
          b,
          "diagram",
          "Auftragseingang · Ergänze A bis D. Nach der Erfassung müssen Buchhaltung und Lager unabhängig voneinander prüfen. Die Ware ist entweder verfügbar oder fehlt.",
          ["Auftrag ist erfasst", "AND", "Verfügbarkeit prüfen", "XOR"],
          "Die Erfassung liefert einen Zustand. Beide Prüfungen müssen laufen. Die Verfügbarkeit hat genau zwei sich ausschließende Ergebnisse.",
          {
            graph: order("test"),
            examGraph: order("exam"),
            level: 2,
            rows: [
              "A · Nach der Erfassung",
              "B · Start der Prüfungen",
              "C · Tätigkeit des Lagers",
              "D · Ergebnisverzweigung des Lagers",
            ],
            options: [
              ...gates,
              "Verfügbarkeit prüfen",
              "Auftrag ist erfasst",
              "Auftrag erfassen",
              "Vertrieb informieren",
            ],
          },
        ),
        item(
          "epk-42-b",
          b,
          "diagram",
          "Rechnungsfreigabe · Ergänze E bis H. Die Buchhaltung darf erst dann abrechnen, wenn die Kreditwürdigkeit ausreicht und die Ware auf Lager ist.",
          [
            "Produkt verfügbar",
            "Produkt nicht verfügbar",
            "AND",
            "Buchhaltung",
          ],
          "Nur die positiven Ergebnisse führen gemeinsam zur Rechnung. Fehlt Ware, wird die Beschaffung informiert.",
          {
            graph: order("result"),
            examGraph: order("exam"),
            level: 2,
            rows: [
              "E · Richtung Rechnung",
              "F · Richtung Beschaffung",
              "G · Prüfungen zusammenführen",
              "H · Zuständig für Rechnung",
            ],
            options: [
              ...gates,
              "Produkt nicht verfügbar",
              "Produkt verfügbar",
              "Vertrieb",
              "Buchhaltung",
              "Lager",
            ],
          },
        ),
        item(
          "epk-42-c",
          b,
          "diagram",
          "Versand · Ergänze I bis M. Nach der Rechnungserstellung verschickt das Lager das Produkt zusammen mit dem Beleg. Die Zustellung ist noch nicht bestätigt.",
          [
            "Rechnung ist erstellt",
            "Rechnung",
            "Ware mit Rechnung versenden",
            "Lager",
            "Ware und Rechnung sind versandt",
          ],
          "Die Rechnung ist erst Ausgabe der Buchhaltung und anschließend Eingabe für den Versand im Lager. Die Zustellung ist bei Versand noch nicht bestätigt.",
          {
            graph: order("send"),
            examGraph: order("exam"),
            level: 2,
            rows: [
              "I · Zustand nach Erstellung",
              "J · Mitgesandtes Dokument",
              "K · Letzte Tätigkeit",
              "L · Zuständige Stelle",
              "M · Endereignis",
            ],
            options: [
              "Ware und Rechnung sind versandt",
              "Ware ist zugestellt",
              "Rechnung",
              "Lager",
              "Buchhaltung",
              "Ware mit Rechnung versenden",
              "Rechnung ist erstellt",
              "Auftrag",
            ],
          },
        ),
        item(
          "epk-42-d",
          b + " · Transfer",
          "connect",
          "Der Vertrieb betreut den Kunden, die Beschaffung besorgt fehlende Ware. Für die Rechnung müssen Kreditwürdigkeit und Bestand ausreichen. Was folgt jeweils direkt aus dem Prüfungsergebnis?",
          [
            "Vertrieb informieren",
            "Beschaffung informieren",
            "Rechnung erstellen",
          ],
          "Die beiden Fehler werden an verschiedene Stellen gemeldet. Beide positiven Prüfungen geben die Rechnung frei.",
          {
            transfer: true,
            rows: [
              "Kreditwürdigkeit reicht nicht",
              "Ware fehlt",
              "Beide Prüfungen erfolgreich",
            ],
            options: [
              "Rechnung erstellen",
              "Beschaffung informieren",
              "Vertrieb informieren",
              "Ware versenden",
            ],
          },
        ),
      ],
      summary:
        "Parallel prüfen, je Prüfung alternativ entscheiden und die positiven Ergebnisse gemeinsam abwarten.",
    },
    {
      id: "epk-audit",
      title: "4.3 · Sechs Fehler im Wareneingang",
      goal: "Ich kann sechs Modellierungsfehler erkennen und die betroffenen Stellen korrigieren.",
      sections: [
        {
          title: "Prüfauftrag",
          body: "Die Warenannahme prüft die Verpackung. Bei einem Schaden holt sie eine Bestätigung beim Frachtführer ein. Nach der Dokumentation kontrolliert das Lager Menge und Qualität. Bei Abweichungen geht eine Mängelrüge heraus. Stimmen beide Prüfungen, wird der Wareneingang erfasst.",
        },
        {
          title: "Eigene Auslegung der Aufgabe",
          body: "Auf S. 12 fehlt ein Lösungsschlüssel. Für die sechs Markierungen gelten hier folgende Annahmen. Beide Mängelrügen zeigen das jeweils ausgegebene Dokument. Ein Endzustand zählt als Ergebnis der letzten Funktion, nicht als zusätzlicher Arbeitsschritt. Stricharten sind an S. 8 angeglichen. Zusätzliche Ressourcen, Stellen oder Tätigkeiten brauchst du nicht.",
        },
        {
          title: "So prüfst du systematisch",
          body: "Lies jeden Weg vom Start bis zum Ende. Prüfe an den Verzweigungen, ob die Ergebnisse gleichzeitig möglich sind. Frage bei seitlichen Verbindungen, wer handelt und ob die dargestellten Dokumente gelesen oder ausgegeben werden.",
        },
      ],
      cards: [
        [
          "Mängelrüge als Ausgabe",
          "Bei einem dargestellten Ausgangsdokument führt der Informationspfeil von der Funktion zum Dokument.",
        ],
        [
          "Abschluss der ePK",
          "Nach der letzten Tätigkeit steht der erreichte Zustand als Ergebnisereignis.",
        ],
      ],
      questions: [
        item(
          "epk-43-find",
          c,
          "errors",
          "Markiere sechs Stellen. Bei falscher Zuordnung oder Pfeilrichtung wähle das seitliche Objekt. Bei fehlendem Element wähle die Funktion direkt davor. Beide Rügen sind als Ausgaben gemeint.",
          mistakes,
          correction,
          {
            level: 3,
            graph: badReceipt,
            solutionGraph: receipt(true),
            options: badReceipt.nodes.map((n) => n.id),
          },
        ),
        item(
          "epk-43-fix",
          c,
          "diagram",
          "Ordne jeder Problemstelle die passende Korrektur zu. Eine Korrektur passt zweimal.",
          [fixes[0], fixes[1], fixes[2], fixes[2], fixes[3], fixes[4]],
          correction,
          {
            level: 3,
            rows: [
              "A · Warenannahme",
              "C · Nach der Verpackungsprüfung",
              "Q · Ergebnis der Mengenprüfung",
              "R · Ergebnis der Qualitätsprüfung",
              "MA · Rüge zur Menge",
              "Z · Nach der Erfassung",
            ],
            options: fixes,
            graph: badReceipt,
            solutionGraph: receipt(true),
          },
        ),
        item(
          "epk-43-why",
          c + " · Transfer",
          "single",
          "Warum ist ein inklusives OR direkt nach der Mengenprüfung ungeeignet?",
          ["Es würde beide gegensätzlichen Ergebnisse zulassen."],
          "Für dieselbe Lieferung und dasselbe Soll sind vollständig und unvollständig Gegensätze. Die Auswahl ist exklusiv.",
          {
            options: [
              "Es würde beide gegensätzlichen Ergebnisse zulassen.",
              "OR ist in ePKs immer verboten.",
              "Es würde gar keinen Zweig aktivieren.",
            ],
          },
        ),
      ],
      summary:
        "Kontrolliere zuerst die Logik der Wege, danach Zuordnungen und Datenrichtungen. Das letzte Ereignis benennt das erreichte Ergebnis.",
    },
  ],
};

const pizza = draw(
  "bpmn",
  [
    ["s", "start", "Hunger festgestellt", 0, 0.5],
    ["g", "xor", "Wie essen?", 1, 0.5],
    ["t", "task", "Pasta kochen", 2, 0],
    ["p", "sub", "Pizza bestellen", 2, 1],
    ["w", "intermediate", "Pizza erhalten", 3, 1],
    ["j", "xor", "", 4, 0.5],
    ["e", "task", "Mahlzeit verzehren", 5, 0.5],
    ["z", "end", "Hunger gestillt", 6, 0.5],
  ],
  "s g",
  ["g", "t", "Selbst kochen"],
  ["g", "p", "Bestellen"],
  "p w j e z",
  "t j",
);
const race = draw(
  "bpmn",
  [
    ["s", "start", "Anfrage liegt vor", 0, 0.5],
    ["t", "task", "Rückfrage senden", 1, 0.5],
    ["g", "based", "Was tritt zuerst ein?", 2, 0.5],
    ["a", "catch", "Antwort eingegangen", 3, 0],
    ["b", "timer", "Frist abgelaufen", 3, 1],
    ["c", "task", "Antwort prüfen", 4, 0],
    ["d", "task", "Anfrage eskalieren", 4, 1],
    ["e", "end", "Antwort geprüft", 5, 0],
    ["f", "end", "Anfrage eskaliert", 5, 1],
  ],
  "s t g a c e",
  "g b d f",
);
function meal(gate: "xor" | "or" | "and" | "gateway") {
  const test = gate === "gateway",
    both = gate === "and",
    exclusive = gate === "xor";
  return draw(
    "bpmn",
    [
      ["s", "start", "Hunger festgestellt", 0, 0.5],
      ["t", "task", "Rezept aussuchen", 1, 0.5],
      [
        "A",
        gate,
        test
          ? "A"
          : both
            ? ""
            : exclusive
              ? "Welches Gericht?"
              : "Welche Speisen?",
        2,
        0.5,
      ],
      ["B", "task", test ? "B" : "Steak braten", 3, 0],
      ["C", "task", test ? "C" : "Salat anrichten", 3, 1],
      ["D", gate, test ? "D" : "", 4, 0.5],
      ["E", "task", test ? "E" : "Mahlzeit verzehren", 5, 0.5],
      ["z", "end", "Hunger gestillt", 6, 0.5],
    ],
    "s t A",
    ["A", "B", both ? undefined : "Steak"],
    ["A", "C", both ? undefined : "Salat"],
    "B D E z",
    "C D",
  );
}
const flo = meal("xor");
const menu = meal("gateway");
const mealOptions = [
  ...gates,
  "Mahlzeit verzehren",
  "Salat anrichten",
  "Steak braten",
];
const mealRows = [
  "A · Aufteilen",
  "B · Steak",
  "C · Salat",
  "D · Zusammenführen",
  "E · Gemeinsame Tätigkeit",
];

// S. 15. Nur die mittlere Bahn ist im Blatt eindeutig benannt.
const staff = "Antragstellende",
  head = "Abteilungsleitung",
  review = "Weitere Prüfstelle";
function travel(part: "exam" | "begin" | "decision" | "end" | "solution") {
  const begin = part === "exam" || part === "begin",
    choice = part === "exam" || part === "decision",
    end = part === "exam" || part === "end";
  return draw(
    "bpmn",
    [
      [
        "A",
        begin ? "unknown" : "start",
        begin ? "A" : "Reisebedarf liegt vor",
        0,
        0,
        staff,
      ],
      ["request", "task", "Dienstreiseantrag ausfüllen", 1, 0, staff],
      ["applied", "task", "Status „beantragt“ setzen", 2, 2, head],
      ["B", "task", begin ? "B" : "Dienstantrag prüfen", 3, 2, head],
      ["approve", "xor", "Leitung genehmigt?", 4, 2, head],
      ["cost", "xor", "Gesamtkosten unter 500 €?", 5, 2, head],
      ["check", "task", "Dienstreise prüfen", 6, 4, review],
      [
        "E",
        choice ? "gateway" : "xor",
        choice ? "E" : "Genehmigt?",
        7,
        4,
        review,
      ],
      ["G", choice ? "gateway" : "xor", choice ? "G" : "", 7, 2, head],
      ["ok", "task", "Status „genehmigt“ setzen", 9, 2, head],
      ["H", "task", choice ? "H" : "Status „abgelehnt“ setzen", 5, 3, head],
      ["deny", "task", "Status „abgelehnt“ setzen", 9, 4, review],
      [
        "I",
        choice ? "unknown" : "end",
        choice ? "I" : "Dienstreise abgelehnt",
        10,
        3,
        head,
      ],
      [
        "J",
        end ? "unknown" : "timer",
        end ? "J" : "Reisebeginn erreicht",
        11,
        0,
        staff,
      ],
      ["leave", "xor", "Reise angetreten?", 12, 0, staff],
      ["cancel", "task", "Status „abgesagt“ setzen", 13, 1, staff],
      ["canceled", "end", "Dienstreise abgesagt", 14, 1, staff],
      ["travel", "task", "Dienstreise durchführen", 13, 0, staff],
      ["done", "task", "Status „erledigt“ setzen", 14, 0, staff],
      ["finish", "end", "Dienstreise durchgeführt", 15, 0, staff],
    ],
    "A request applied B approve",
    ["approve", "cost", begin ? "C" : "ja"],
    ["approve", "H", begin ? "D" : "nein"],
    ["cost", "G", "ja"],
    ["cost", "check", "nein"],
    "check E",
    ["E", "G", "genehmigt"],
    ["E", "deny", choice ? "F" : "abgelehnt"],
    "G ok J leave",
    "deny I",
    "H I",
    ["leave", "cancel", end ? "K" : "abgesagt"],
    ["leave", "travel", "angetreten"],
    "cancel canceled",
    "travel done finish",
  );
}

const artifacts = draw(
  "bpmn",
  [
    ["s", "start", "Anfrage liegt vor", 0, 1],
    ["in", "data", "Anfrage als PDF", 1, 0],
    ["t", "task", "Anfrage erfassen", 1, 1],
    ["db", "store", "Ticketdatenbank", 1, 2],
    ["app", "it", "CRM-System", 2, 0],
    ["u", "task", "Kontakt prüfen", 2, 1],
    ["note", "note", "Rückruf erwünscht", 2, 2],
    ["e", "end", "Kontakt geprüft", 3, 1],
  ],
  "s t u e",
  "in t",
  "t db",
  ["app", "u", "association"],
  ["u", "note", "association"],
);
const gatewayNames = ["XOR", "OR", "AND", "Ereignisbasiertes Gateway"];
const both = "S. 14 · 5.2";
const mealAssignment = (gate: "or" | "and") =>
  item(
    "bpmn-52-" + gate,
    both,
    "diagram",
    gate === "or"
      ? "Modelliere alle drei zulässigen Bestellungen. Florian isst nur Steak, nur Salat oder beides."
      : "Modelliere die feste Kombination. Florian bereitet immer Steak und Salat zu und isst erst, wenn beides fertig ist.",
    [
      gate.toUpperCase(),
      "Steak braten",
      "Salat anrichten",
      gate.toUpperCase(),
      "Mahlzeit verzehren",
    ],
    gate === "or"
      ? "OR startet eine oder beide Zubereitungen. Der OR-Join wartet auf alle tatsächlich gestarteten Zweige. Ein AND-Join würde bei einer einzelnen Auswahl vergebens warten."
      : "Der AND-Split startet beide Zweige. Der AND-Join führt sie erst zusammen, wenn sowohl Steak als auch Salat fertig sind.",
    {
      rows: mealRows,
      options: mealOptions,
      graph: menu,
      solutionGraph: meal(gate),
      level: 2,
    },
  );
const fullTrip = travel("solution");
const eventChoices = [
  "Startereignis",
  "Endereignis",
  "Zeit-Zwischenereignis",
  "Zeit-Startereignis",
  "Einfaches Zwischenereignis",
];
export const c5: Chapter = {
  id: "c5",
  title: "BPMN – Geschäftsprozesse modellieren",
  lessons: [
    {
      id: "bpmn-shapes",
      title: "Symbole, Daten und Zuständigkeiten",
      goal: "Ich kann die Flussobjekte einer BPMN lesen, Zuständigkeiten abgrenzen und die Darstellung mit einer ePK vergleichen.",
      sections: [
        {
          title: "Von der ePK zur BPMN",
          body: "BPMN steht für Business Process Model and Notation. Das Arbeitsblatt verwendet auch die ältere Bezeichnung Business Process Modelling Notation. Unternehmen wählen die Modellierungssprache oft passend zur eingesetzten Software. Bei DataSol helfen die Bahnen der BPMN, den Wechsel der Zuständigkeit nach einer Auftragsübergabe sichtbar zu machen.",
        },
        {
          title: "Lies zuerst die Kreise und Rechtecke",
          body: "Im Unterrichtsmodell beginnt und endet jeder Prozess mit einem Ereignis. Ein dünner Kreis markiert den Start, ein doppelter Rand ein Zwischenereignis und ein dicker Rand das Ende. Beschreibe den Zustand, etwa „Hunger festgestellt“. Ein abgerundetes Rechteck zeigt eine Aktivität. Benenne sie mit Objekt und Verb, etwa „Pasta kochen“. Ein kleines Plus unten kennzeichnet einen eingeklappten Unterprozess wie „Pizza bestellen“. Im Beispiel wartet Florian an einem Zwischenereignis, bis die Pizza eintrifft. Die einzelnen Bestellschritte bleiben verborgen.",
          graph: pizza,
        },
        {
          title: "Rauten statt Konnektorkreise",
          body: "Beide Notationen zeigen gerichtete Wege, Ereignisse und Tätigkeiten. Eine ePK nutzt Sechsecke für Ereignisse und Kreise für Konnektoren. In der BPMN sind die Ereignisse rund und Gateways rautenförmig. Gateways verzweigen und vereinen den Fluss. Beschrifte ein entscheidendes Gateway mit einer Frage und seine Ausgänge mit den möglichen Antworten. Mehrere Aktivitäten dürfen direkt aufeinanderfolgen.",
        },
        {
          title: "Pool, Lane und weitere Beteiligte",
          body: "Ein Pool steht für einen Teilnehmer mit eigenem Prozess. Für Aufgaben nach diesem Blatt zeichnest du pro dargestelltem Prozess höchstens einen Start und mindestens ein Ende. Das ist eine Schulkonvention. Lanes unterteilen den Pool nach Verantwortung, etwa in Vertrieb, Buchhaltung oder CRM-System. Auch Lanes lassen sich unterteilen. Ein zusätzliches Personensymbol an einer Aktivität zeigt zum Beispiel fachliche Mitverantwortung.",
        },
        {
          title: "Welcher Pfeil verbindet die Beteiligten?",
          body: "Der durchgezogene Sequenzfluss ordnet Schritte innerhalb eines Pools. Er darf Lane-Grenzen überschreiten. Der gestrichelte Nachrichtenfluss mit offenem Kreis am Anfang und offener Pfeilspitze verbindet verschiedene Pools. Die gepunktete Assoziation verknüpft eine Erläuterung oder ein Artefakt mit einem Element, ohne die Reihenfolge zu ändern.",
        },
        {
          title: "Dokument oder dauerhafte Ablage?",
          body: "Ein Blatt mit gefalteter Ecke bezeichnet ein Datenobjekt, etwa eine einzelne Anfrage. Ein Zylinder ist ein Datenspeicher wie die Ticketdatenbank. Ein Monitor kennzeichnet in der Legende des Blatts ein unterstützendes IT-System. Eine offene Klammer hält eine Anmerkung fest. Ein gestrichelter Rahmen gruppiert zusammengehörige Schritte optisch. Die Gruppierung löst keine Schritte aus.",
          graph: artifacts,
        },
      ],
      cards: [
        [
          "BPMN",
          "Business Process Model and Notation. Eine grafische Sprache für Geschäftsprozesse.",
        ],
        [
          "Aufgabe und Unterprozess",
          "Eine Aufgabe ist auf der aktuellen Ebene ein einzelner Schritt. Ein eingeklappter Unterprozess bündelt weitere Schritte und trägt unten ein Plus.",
        ],
        [
          "Pool und Lane",
          "Ein Pool stellt einen Teilnehmer dar. Seine Lanes ordnen Verantwortungsbereiche innerhalb des Pools zu.",
        ],
        [
          "Sequenzfluss oder Nachrichtenfluss?",
          "Sequenzflüsse bleiben im Pool. Nachrichtenflüsse verbinden verschiedene Teilnehmer über Poolgrenzen hinweg.",
        ],
        [
          "Assoziation",
          "Zuordnung etwa einer Anmerkung zu einer Aufgabe, ohne die Reihenfolge zu bestimmen.",
        ],
        [
          "Datenspeicher und Datenobjekt",
          "Ein Zylinder steht für dauerhafte Ablage. Das Blattsymbol zeigt beispielsweise ein einzelnes Dokument.",
        ],
      ],
      questions: [
        item(
          "bpmn-symbol",
          m,
          "symbol",
          "Was bedeutet das kleine Plus am unteren Rand von „Pizza bestellen“?",
          ["Eingeklappter Unterprozess"],
          "Im Unterprozess könnten unter anderem die Wahl des Belags und die Bezahlung stecken. Das Plus in einer Raute hätte eine andere Bedeutung.",
          {
            graph: pizza,
            options: [
              "Paralleles Gateway",
              "Eingeklappter Unterprozess",
              "Start eines neuen Pools",
              "Zwischenereignis",
            ],
          },
        ),
        item(
          "bpmn-flows",
          m,
          "connect",
          "Welche Verbindung passt jeweils?",
          ["Sequenzfluss", "Nachrichtenfluss", "Assoziation"],
          "Zwei Lanes können zum selben Pool gehören. Die Nachricht an einen anderen Teilnehmer überquert dagegen die Poolgrenze. Ein Hinweis steuert den Prozess nicht.",
          {
            rows: [
              "Vertrieb übergibt an Buchhaltung im selben Pool",
              "Kunde schickt eine Bestellung an das Unternehmen in einem anderen Pool",
              "Hinweis wird an eine Aufgabe geheftet",
            ],
            options: ["Sequenzfluss", "Assoziation", "Nachrichtenfluss"],
          },
        ),
        item(
          "bpmn-roles",
          m,
          "match",
          "Ordne die Details aus der Legende zu.",
          [
            "Pool",
            "Lane",
            "Zusätzlicher Beteiligter",
            "Gruppierung",
            "IT-System",
            "Anmerkung",
          ],
          "Pool und Lane strukturieren Zuständigkeiten. Person und Monitor zeigen weitere Beteiligung und Unterstützung. Rahmen und Klammer ergänzen die Darstellung.",
          {
            rows: [
              "Teilnehmer mit eigenem Prozess",
              "Verantwortungsbereich innerhalb eines Teilnehmers",
              "Fachliche Mitverantwortung an einer Aufgabe",
              "Gestrichelter Rahmen um mehrere Schritte",
              "Monitor für eine unterstützende Anwendung",
              "Text neben einer offenen Klammer",
            ],
            options: [
              "IT-System",
              "Pool",
              "Anmerkung",
              "Zusätzlicher Beteiligter",
              "Lane",
              "Gruppierung",
            ],
          },
        ),
        item(
          "bpmn-data",
          m,
          "table",
          "Welche Daten oder Ereignisse sind gemeint?",
          [
            "Datenobjekt",
            "Datenspeicher",
            "Startereignis",
            "Zwischenereignis",
            "Endereignis",
          ],
          "Unterscheide einzelne Daten von ihrem Speicherort. Bei Ereignissen zeigt die Umrandung, wo sie im Ablauf stehen.",
          {
            rows: [
              "Ein einzelnes Dokument mit gefalteter Ecke",
              "Dauerhafte Datenbank",
              "Dünner einfacher Kreis",
              "Doppelter Kreis",
              "Dicker Kreis",
            ],
            options: [
              "Datenspeicher",
              "Datenobjekt",
              "Startereignis",
              "Zwischenereignis",
              "Endereignis",
            ],
          },
        ),
        item(
          "bpmn-epk",
          m,
          "multi",
          "Welche Aussagen über ePK und BPMN treffen nach den Regeln dieses Kurses zu?",
          [
            "Beide zeigen eine gerichtete Reihenfolge.",
            "Die BPMN erlaubt direkt aufeinanderfolgende Aufgaben.",
            "Eine ePK verbindet Stellen mit Funktionen.",
          ],
          "In der BPMN ordnen unter anderem Lanes die Verantwortung zu. In der ePK müssen Ereignis und Funktion im Kontrollfluss abwechseln.",
          {
            options: [
              "Beide zeigen eine gerichtete Reihenfolge.",
              "Die BPMN erlaubt direkt aufeinanderfolgende Aufgaben.",
              "Eine ePK verbindet Stellen mit Funktionen.",
              "In beiden Sprachen sind Ereignisse Sechsecke.",
              "Eine ePK erlaubt zwei direkt aufeinanderfolgende Funktionen.",
            ],
          },
        ),
      ],
      summary:
        "Suche zuerst Start und Ende. Lies danach die Folge der Aktivitäten. An den Lanes erkennst du Übergaben, an Poolgrenzen den Nachrichtenaustausch.",
    },
    {
      id: "bpmn-gates",
      title: "Die vier Gateways",
      goal: "Ich kann Verzweigungen und Zusammenführungen nach der Anzahl aktiver Wege und dem ersten eintretenden Ereignis auswählen.",
      sections: [
        {
          title: "Eine Entscheidung oder mehrere?",
          body: "XOR (Kreuz) lässt genau eine Alternative zu. Beim Zusammenführen genügt die Ankunft auf einem Alternativweg. OR (Kreis) aktiviert eine oder mehrere zutreffende Alternativen. Die zugehörige Zusammenführung wartet auf alle aktivierten Wege. Das ist wichtig, wenn beispielsweise ein Kunde per E-Mail, per SMS oder über beide Kanäle benachrichtigt wird.",
        },
        {
          title: "Alle Wege gemeinsam",
          body: "AND (Plus) aktiviert alle ausgehenden Wege ohne Auswahl. Die Zusammenführung wartet auf alle eingehenden Wege. Die Aufgaben können parallel laufen, müssen aber nicht zur selben Zeit fertig werden.",
        },
        {
          title: "Wenn das nächste Ereignis entscheidet",
          body: "Beim ereignisbasierten Gateway mit Fünfeck im Doppelkreis steht beim Erreichen noch nicht fest, welches Ereignis zuerst eintritt. Geht die Antwort zuerst ein, entfällt hier der Weg über die Frist. Läuft die Frist zuerst ab, folgt die Eskalation. Dieses Gateway dient der Verzweigung. Es hat keine entsprechende Zusammenführung.",
          graph: race,
        },
      ],
      cards: [
        [
          "Exklusives Gateway (XOR)",
          "Genau ein Ausgang. Eine eingehende Alternative genügt beim Zusammenführen.",
        ],
        [
          "Inklusives Gateway (OR)",
          "Mindestens ein Ausgang. Das passende Join wartet auf alle aktivierten Wege.",
        ],
        [
          "Paralleles Gateway (AND)",
          "Alle Wege starten. Am Join müssen alle eingehen.",
        ],
        [
          "Ereignisbasiertes Gateway",
          "Das zuerst eintretende Folgeereignis entscheidet, etwa eine Antwort oder ein Fristablauf.",
        ],
      ],
      questions: [
        item(
          "bpmn-gate-pick",
          m,
          "match",
          "Wähle die passende Verzweigung.",
          ["OR", "AND", "XOR", "Ereignisbasiertes Gateway"],
          "Prüfe, ob die Entscheidung schon auf Basis von Daten fällt oder erst ein Ereignis den Weg bestimmt. Bei Daten zählt die Anzahl der zulässigen Wege.",
          {
            rows: [
              "Benachrichtigung über einen oder beide Kanäle",
              "In jedem Fall Bestand und Bonität prüfen",
              "Bestellung entweder annehmen oder ablehnen",
              "Auf Antwort oder Fristablauf warten",
            ],
            options: gatewayNames,
          },
        ),
        item(
          "bpmn-gate-join",
          m,
          "table",
          "Zu welchem Gateway passt die Aussage über das Zusammenführen der Wege? Ein Typ kann nur verzweigen.",
          ["XOR", "OR", "AND", "Ereignisbasiertes Gateway"],
          "Ein OR-Join wartet in dieser Verzweigung nur auf aktivierte Pfade. Ein AND-Join braucht alle. Das ereignisbasierte Gateway hat keine Join-Variante.",
          {
            rows: [
              "Eine der alternativen Kanten genügt",
              "Alle gewählten Wege abwarten, ungewählte überspringen",
              "Alle eingehenden Kanten abwarten",
              "Für diesen Gateway-Typ ist keine Zusammenführung vorgesehen",
            ],
            options: gatewayNames,
            level: 2,
          },
        ),
        item(
          "bpmn-timeout",
          m,
          "single",
          "Die Rückfrage geht um 9 Uhr hinaus. Die Frist endet um 10 Uhr, die Antwort kommt um 10.05 Uhr. Was passiert in diesem Modell?",
          ["Die Anfrage wird eskaliert."],
          "Das Zeitereignis ist zuerst eingetreten. Die spätere Antwort löst den anderen Pfad in dieser Instanz nicht mehr aus.",
          {
            graph: race,
            options: [
              "Die Anfrage wird eskaliert.",
              "Beide Wege laufen.",
              "Die Antwort wird zuerst geprüft.",
            ],
          },
        ),
      ],
      summary:
        "XOR bedeutet genau einen, OR mindestens einen und AND alle Wege. Ist die Reihenfolge künftiger Ereignisse entscheidend, verwende das ereignisbasierte Gateway.",
    },
    {
      id: "bpmn-meal",
      title: "5.1 und 5.2 · Florians Mahlzeit",
      goal: "Ich kann Florians Ablauf lesen und für unterschiedliche Kombinationen aus Steak und Salat modellieren.",
      sections: [
        {
          title: "5.1 · Welche Frage steht an der Raute?",
          body: "Florian hat Hunger. Nach der Rezeptwahl entscheidet er sich für genau ein Gericht. Die erste Raute fragt deshalb „Welches Gericht?“. Die zweite vereinigt die Alternativen. Erst dann isst Florian. Folge dem Weg einmal für Steak und einmal für Salat.",
          graph: flo,
        },
        {
          title: "Was ist hier der Unterprozess?",
          body: "Die dritte Teilfrage verlangt einen Unterprozess. Im unteren Florian-Modell ist keiner ausdrücklich als eingeklappt markiert. Im oberen Anwendungsbeispiel auf S. 14 trägt „Pizza bestellen“ das Plus. Möchtest du Florians Modell verfeinern, könntest du „Steak braten“ beispielsweise in Vorbereiten, Braten und Ruhenlassen zerlegen und den Unterprozess entsprechend kennzeichnen.",
        },
        {
          title: "5.2 · Eine Auswahl oder eine feste Kombination?",
          body: "Im ersten Fall sind Steak allein, Salat allein und beide Speisen erlaubt. Das Modell braucht eine inklusive Auswahl. Im zweiten Fall gehören beide Speisen immer zur Mahlzeit. Starte beide Zubereitungen parallel. Achte beim Zusammenführen darauf, ob alle möglichen oder nur die gewählten Zubereitungen beendet sein müssen.",
        },
        {
          title: "Eigene Skizze",
          body: "Zeichne beide Varianten im Diagrammeditor oder auf Papier. Setze Start und Ende, platziere die Aufgaben, verbinde die passenden Gateways und beschrifte beim inklusiven Gateway die Bedingungen. Vergleiche deine Skizzen nach dem Lösen mit den beiden Beispielen.",
        },
      ],
      cards: [
        [
          "Florians ursprüngliche Wahl",
          "„Welches Gericht?“ mit XOR. Es gibt entweder Steak oder Salat.",
        ],
        [
          "Florian darf beides wählen",
          "OR erlaubt Steak allein, Salat allein oder beides. AND verlangt stets beide Speisen.",
        ],
      ],
      questions: [
        item(
          "bpmn-51-1",
          f,
          "single",
          "Welche Frage und welches Gateway beschreiben Florians erste Raute im Ausgangsmodell?",
          ["Welches Gericht? · XOR"],
          "Das Kreuz in der Raute steht für eine exklusive Wahl. Florian entscheidet sich im Ausgangsmodell für genau eines der Gerichte.",
          {
            graph: flo,
            options: [
              "Welches Gericht? · XOR",
              "Welche Speisen? · OR",
              "Was wird gleichzeitig zubereitet? · AND",
              "Was wird zuerst fertig? · ereignisbasiert",
            ],
          },
        ),
        item(
          "bpmn-51-2",
          f,
          "multi",
          "Markiere alle Tätigkeiten, die du als Beispiel für eine Aufgabe in Florians Modell nennen könntest.",
          [
            "Rezept aussuchen",
            "Steak braten",
            "Salat anrichten",
            "Mahlzeit verzehren",
          ],
          "Die abgerundeten Rechtecke stellen Tätigkeiten dar. Der Hunger ist ein Zustand und die Frage gehört an die Raute.",
          {
            graph: flo,
            options: [
              "Rezept aussuchen",
              "Hunger festgestellt",
              "Steak braten",
              "Salat anrichten",
              "Welches Gericht?",
              "Mahlzeit verzehren",
            ],
          },
        ),
        item(
          "bpmn-51-3",
          f,
          "text",
          "Vergleiche das Florian-Modell mit dem Pizza-Beispiel. Nenne einen ausdrücklich markierten Unterprozess und beschreibe sein Zeichen.",
          [
            "Pizza bestellen als Beispiel aus der oberen Abbildung erkannt",
            "Kleines Plus im Rechteck erklärt",
            "Im Florian-Modell keinen ausdrücklich markierten Unterprozess behauptet",
          ],
          "„Pizza bestellen“ ist im oberen Beispiel ein eingeklappter Unterprozess, erkennbar am Plus unten im Rechteck. Florians Abbildung darunter zeigt keine solche Markierung.",
          { graph: pizza },
        ),
        item(
          "bpmn-51-4",
          f,
          "match",
          "Ordne Anfang und Ergebnis der Mahlzeit zu.",
          ["Hunger festgestellt", "Hunger gestillt"],
          "Der dünne Kreis zeigt den Auslöser, der dicke das Ergebnis. Die Rezeptwahl und das Essen sind Tätigkeiten dazwischen.",
          {
            graph: flo,
            rows: ["Startereignis", "Endereignis"],
            options: [
              "Hunger festgestellt",
              "Rezept aussuchen",
              "Hunger gestillt",
              "Mahlzeit verzehren",
            ],
          },
        ),
        mealAssignment("or"),
        mealAssignment("and"),
        item(
          "bpmn-52-draw",
          both + " · Transfer",
          "case",
          "Skizziere auf Papier zwei Wege von Florians Hunger über die Rezeptwahl bis zum Essen. In Variante 1 wählt er Steak, Salat oder beides. In Variante 2 gibt es immer beides. Beschreibe jeweils die Verzweigung und das Zusammenführen. Wann darf Florian essen, wenn erst der Salat fertig ist?",
          [
            "Beide Modelle mit Start, Rezeptwahl, Zubereitung, Mahlzeit und Ende gezeichnet",
            "OR-Split und OR-Join mit optionalem Steak richtig verwendet",
            "AND-Split und AND-Join mit Pflichtzweigen richtig verwendet",
            "Wartebedingung in beiden Varianten erläutert",
          ],
          "Bei OR darf Florian sofort essen, wenn er nur Salat gewählt hat. War auch Steak bestellt, wartet die Zusammenführung darauf. Bei AND wartet Florian immer auf beide Gerichte. Beide Skizzen beginnen mit festgestelltem Hunger und enden mit gestilltem Hunger.",
          { transfer: true, level: 3 },
        ),
      ],
      summary:
        "Die Aufgaben bleiben fast gleich, die Verknüpfung ändert sich. Ein Gericht bedeutet XOR, freie Kombination OR und die feste Kombination AND.",
    },
    {
      id: "bpmn-trip",
      title: "5.3 · Eine Dienstreise beantragen",
      goal: "Ich kann den Dienstreiseantrag mit seinen Zuständigkeiten, Kostenentscheidungen und möglichen Enden ergänzen.",
      sections: [
        {
          title: "Schritt 1 · Vom Antrag zur Kostenprüfung",
          body: "Der Antrag wird ausgefüllt und als „beantragt“ gekennzeichnet. Die Abteilungsleitung prüft ihn. Bei Ablehnung endet der Vorgang nach der Statusänderung. Bei Zustimmung entscheidet der Gesamtbetrag über den weiteren Weg. In der Vorlage ist nur die mittlere Lane eindeutig benannt. Die beiden übrigen Rollen und der Name des Startzustands sind eigene Lesebezeichnungen.",
        },
        {
          title: "Schritt 2 · Die Schwelle genau lesen",
          body: "Unter 500 € reicht die Genehmigung der Abteilungsleitung. Ab genau 500 € muss auch die weitere Prüfstelle zustimmen. Bei einem Nein wird der Status „abgelehnt“ gesetzt. Die zwei erfolgreichen Wege sind Alternativen, deshalb genügt vor dem Setzen des Status „genehmigt“ eine eingehende Freigabe.",
        },
        {
          title: "Schritt 3 · Vom Datum bis zum Ende",
          body: "Nach der Genehmigung wartet der laufende Prozess auf den Reisebeginn. Der Doppelkreis mit Uhr ist ein Zeit-Zwischenereignis. Eine Absage führt zum Status „abgesagt“ und zum entsprechenden Ende. Bei Antritt wird die Reise durchgeführt und auf „erledigt“ gesetzt. Der Antrag kann also abgelehnt, die Reise abgesagt oder durchgeführt werden.",
          graph: fullTrip,
        },
      ],
      cards: [
        [
          "Kostengrenze der Dienstreise",
          "Unter 500 € entfällt nach Zustimmung der Leitung die weitere Prüfung. Genau 500 € liegen bereits auf dem Prüfpfad.",
        ],
        [
          "Zeit-Zwischenereignis",
          "Doppelkreis mit Uhr. Ein bereits laufender Prozess wartet hier auf das Datum des Reisebeginns.",
        ],
        [
          "Ablehnung oder Absage?",
          "Eine Ablehnung beendet die Prüfung ohne Freigabe. Die Absage betrifft eine bereits genehmigte Reise.",
        ],
      ],
      questions: [
        item(
          "bpmn-53-a",
          d,
          "diagram",
          "Ergänze A bis D. Wähle den Start, die Prüfung und die Ausgänge der ersten Entscheidung.",
          ["Startereignis", "Dienstantrag prüfen", "ja", "nein"],
          "Der Start liegt vor dem Ausfüllen. Die Leitung prüft den Antrag. Nur ihr Ja führt zur Kostenfrage, ihr Nein zur Ablehnung.",
          {
            graph: travel("begin"),
            examGraph: travel("exam"),
            level: 2,
            rows: [
              "A · Prozessbeginn",
              "B · Aufgabe der Abteilungsleitung",
              "C · Weg zur Kostenprüfung",
              "D · Weg zur Ablehnung",
            ],
            options: [
              ...eventChoices,
              "Dienstantrag prüfen",
              "ja",
              "nein",
              "Status „abgelehnt“ setzen",
            ],
          },
        ),
        item(
          "bpmn-53-b",
          d,
          "diagram",
          "Ergänze E bis I. Die zweite Prüfstelle kann zustimmen oder ablehnen. Bei einer Ablehnung endet der Vorgang nach der Statusänderung. Ein Gateway-Typ wird zweimal benötigt.",
          [
            "XOR",
            "abgelehnt",
            "XOR",
            "Status „abgelehnt“ setzen",
            "Endereignis",
          ],
          "Die Prüfstelle genehmigt oder lehnt ab. Die direkte Freigabe unter 500 € und die Freigabe nach weiterer Prüfung schließen sich aus. Daher ist G ein XOR-Join. Eine Ablehnung führt nach dem Statuswechsel zum Ende.",
          {
            graph: travel("decision"),
            examGraph: travel("exam"),
            level: 3,
            rows: [
              "E · Entscheidung nach weiterer Prüfung",
              "F · Negativer Zweig",
              "G · Freigaben zusammenführen",
              "H · Tätigkeit nach Nein der Leitung",
              "I · Ende bei Ablehnung",
            ],
            options: [
              ...gates,
              "abgelehnt",
              "Status „abgelehnt“ setzen",
              "Status „abgesagt“ setzen",
              "Endereignis",
              "Startereignis",
            ],
          },
        ),
        item(
          "bpmn-53-c",
          d,
          "diagram",
          "Ergänze J und K. Der Antrag ist genehmigt. Der Prozess wartet bis zum Reisetermin und unterscheidet dann Antritt und Absage.",
          ["Zeit-Zwischenereignis", "DR abgesagt"],
          "Der Prozess läuft bereits und wartet auf ein Datum. Die Alternative zum Antritt ist nun die Absage der Dienstreise (DR). Eine Ablehnung wäre früher erfolgt.",
          {
            graph: travel("end"),
            examGraph: travel("exam"),
            solutionGraph: fullTrip,
            level: 2,
            rows: [
              "J · Beginn der Dienstreise laut Kalender",
              "K · Weg zum Status „abgesagt“",
            ],
            options: [
              ...eventChoices,
              "DR abgesagt",
              "abgelehnt",
              "DR angetreten",
            ],
          },
        ),
        item(
          "bpmn-53-cost",
          d + " · Transfer",
          "single",
          "Bei Dienstreisen unter 500 € genügt die Zustimmung der Leitung, sonst ist eine weitere Freigabe nötig. Die Leitung stimmt zu. Welche Station folgt bei genau 500 €?",
          ["Weitere Prüfstelle"],
          "Die Frage lautet „unter 500 €?“. Bei 500 € ist die Antwort Nein, daher folgt eine weitere Prüfung.",
          {
            transfer: true,
            options: [
              "Direkt Status „genehmigt“ setzen",
              "Weitere Prüfstelle",
              "Unmittelbar ablehnen",
              "Dienstreise durchführen",
            ],
          },
        ),
        item(
          "bpmn-53-order",
          d + " · Transfer",
          "sort",
          "Die Dienstreise ist bereits genehmigt und findet statt. Ordne den restlichen Weg.",
          [
            "Auf Reisebeginn warten",
            "Antritt feststellen",
            "Dienstreise durchführen",
            "Status „erledigt“ setzen",
            "Ende „Dienstreise durchgeführt“",
          ],
          "Erst am Reisetermin trennt die Entscheidung Antritt und Absage. Der Status „erledigt“ wird nach der Durchführung gesetzt.",
          { transfer: true },
        ),
      ],
      summary:
        "Erst genehmigen, dann auf den Termin warten. Unterscheide die Ablehnung in der Prüfung von einer späteren Absage.",
    },
  ],
};
