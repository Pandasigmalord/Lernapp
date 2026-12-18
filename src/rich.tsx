export function rich(s: string) {
  const terms =
    /(\b(?:[Aa]kutes Problem|[Ll]angfristige Folge|Auslastung|BPMN|ePK|WKD|XOR|AND|OR|SLA|ISO 9001|Vertrieb|Serviceauftrag|Liefertermin|Urlaubsvertretung|Vertretung|Vertrag|Störung|Schnittstelle|Ticket|Kundenzufriedenheit|Bearbeitungsstand|Verantwortung|Freigabe|DataSol|[A-ZÄÖÜ][a-zäöüß]*(?:prozess(?:e|en)?|zeit(?:en)?|organisation|fluss|auslastung|ziel(?:e)?|management)|Gateway[s]?|Funktion(?:en)?|Ereignis(?:se)?|Aktivität(?:en)?|Pool[s]?|Lane[s]?|Leitbild|Prozess(?:e)?|Puffer|Kontrollfluss|Wertschöpfung|Organisationseinheit(?:en)?|Informationsobjekt(?:e)?|Eingabe[n]?|Ausgabe[n]?|Ergebnis(?:se)?|Konnektor(?:en)?|Prozesswegweiser)\b|\b(?:nur|niemals|mindestens|höchstens|genau ein(?:e|en)?|gleichzeitig|entweder|wenn|sonst|oder mehrere|nicht|parallel)\b|[0-9]+(?:[.,][0-9]+)?\s*(?:%|€|Minuten|Stunden)|„[^“]+“)/g;
  return s.split(terms).map((w, i) =>
    i % 2 ? (
      <span
        className={
          /^([Ll]angfristige Folge|Ergebnis|Ausgabe|„|[0-9])/.test(w)
            ? "mint"
            : /^([Aa]kutes Problem|(?!ePK)[a-z])/.test(w)
              ? "amber"
              : "lilac"
        }
        key={i}
      >
        {w}
      </span>
    ) : (
      w
    ),
  );
}
