import { rich } from "./rich";
import { useState } from "react";
import {
  cards,
  chapters,
  examPool,
  historyOf,
  lessons,
  pct,
  questions,
  type Data,
} from "./catalog";
import { shuffle, sumPoints, ihk } from "./grade";
import { Meter, Scoring, type Save } from "./Runner";
import Ember from "./Ember";
import { RotateCw, ArrowRight } from "lucide-react";
export type Begin = (
  ids: string[],
  mode: string,
  lesson?: string,
  minutes?: number,
  loop?: boolean,
) => void;
export function Training({
  data,
  start,
  page,
  id,
}: {
  data: Data;
  start: Begin;
  page: string;
  id: string;
}) {
  const exam = page === "exam",
    error = page === "errors",
    h = historyOf(data);
  const [filter, set] = useState(error ? "Fehler" : id ? "Auswahl" : "Alle");
  const [selected, select] = useState(id ? [id] : lessons.map((l) => l.id));
  const [written, setWritten] = useState(false);
  const [count, size] = useState(10),
    [minutes, time] = useState(0),
    [loop, repeat] = useState(false);
  const targets = lessons.filter((l) =>
    filter === "Auswahl"
      ? selected.includes(l.id)
      : filter === "Unsicher"
        ? [
            "In Bearbeitung",
            "Wiederholung empfohlen",
            "Grundlagen verstanden",
          ].includes(h.level(l))
        : filter === "Sicher"
          ? h.level(l) === "Sicher beherrscht"
          : true,
  );
  const pool =
    filter === "Fehler" ? h.errors : targets.flatMap((l) => l.questions);
  const ids = exam ? examPool(pool, written) : pool.map((q) => q.id);
  const n = Math.min(count, ids.length);
  const chapterCount = chapters.filter((c) =>
    c.lessons.some((l) => targets.includes(l)),
  ).length;
  function toggle(group: string[]) {
    select(
      group.every((x) => selected.includes(x))
        ? selected.filter((x) => !group.includes(x))
        : [...new Set([...selected, ...group])],
    );
  }
  return (
    <div className="stack">
      <h1>
        {exam ? "Klausursimulation" : error ? "Fehlertrainer" : "Wiederholen"}
      </h1>
      <section className="panel stack">
        <p>
          {exam
            ? "Standardmäßig sind alle Kapitel inklusive ePK dabei. Du kannst die Auswahl eingrenzen. Ein Zeitlimit läuft auch nach einem Neuladen weiter."
            : error
              ? "Nach zwei richtigen Antworten in Folge verschwindet eine Aufgabe hier. Häufige Fehler kommen zuerst."
              : "Stell dir eine eigene Runde zusammen. Du kannst jedes Ziel beliebig oft wiederholen."}
        </p>
        {exam && (
          <>
            <div>
              <b>Teilpunkte und Beispielnote nach IHK-Schlüssel</b>
              <Scoring />
            </div>
            <label className="check">
              <input
                type="checkbox"
                checked={written}
                onChange={() => setWritten(!written)}
              />
              Freitext in den Aufgabenpool aufnehmen und nach der Abgabe selbst
              bewerten
            </label>
          </>
        )}
        {!error && (
          <div className="wrap">
            {(exam
              ? ["Alle", "Auswahl"]
              : ["Alle", "Auswahl", "Unsicher", "Fehler", "Sicher"]
            ).map((x) => (
              <button
                key={x}
                aria-pressed={x === filter}
                onClick={() => set(x)}
              >
                {exam
                  ? x === "Alle"
                    ? "Alle Kapitel"
                    : "Kapitel auswählen"
                  : x}
              </button>
            ))}
          </div>
        )}
        {filter === "Auswahl" && (
          <div className="stack">
            <button onClick={() => select([])}>Auswahl leeren</button>
            {chapters.map((c) => (
              <div key={c.id}>
                <label className="check">
                  <input
                    type="checkbox"
                    ref={(box) => {
                      if (box)
                        box.indeterminate =
                          c.lessons.some((l) => selected.includes(l.id)) &&
                          !c.lessons.every((l) => selected.includes(l.id));
                    }}
                    checked={c.lessons.every((l) => selected.includes(l.id))}
                    onChange={() => toggle(c.lessons.map((l) => l.id))}
                  />
                  <b>{c.title}</b>
                </label>
                {c.lessons.map((l) => (
                  <label key={l.id} className="check indent">
                    <input
                      type="checkbox"
                      checked={selected.includes(l.id)}
                      onChange={() => toggle([l.id])}
                    />
                    {l.title}
                  </label>
                ))}
              </div>
            ))}
          </div>
        )}
        <div className="wrap">
          <label>
            Aufgaben (max. {ids.length})
            <input
              type="number"
              min={1}
              max={ids.length || 1}
              value={count || ""}
              onChange={(e) => size(Math.max(0, Math.floor(+e.target.value)))}
            />
          </label>
          {exam ? (
            <label>
              Minuten (0 = ohne Limit)
              <input
                type="number"
                min={0}
                max={240}
                value={minutes || ""}
                placeholder="Ohne Limit"
                onChange={(e) =>
                  time(Math.min(240, Math.max(0, Math.floor(+e.target.value))))
                }
              />
            </label>
          ) : (
            <label className="check">
              <input
                type="checkbox"
                checked={loop}
                onChange={() => repeat(!loop)}
              />
              Endlosmodus
            </label>
          )}
        </div>
        {exam && n > 0 && (
          <small>
            {Math.min(n, chapterCount)} von {chapterCount} gewählten Kapiteln in
            dieser Klausur
          </small>
        )}
        {n > 0 ? (
          <button
            className="primary"
            onClick={() =>
              start(
                (exam || filter === "Fehler" ? ids : shuffle(ids)).slice(0, n),
                exam
                  ? "Klausur"
                  : filter === "Fehler"
                    ? "Fehlertrainer"
                    : "Training",
                "",
                minutes,
                loop,
              )
            }
          >
            {n} {n === 1 ? "Aufgabe" : "Aufgaben"} starten <ArrowRight />
          </button>
        ) : (
          <p>
            {!ids.length
              ? "Keine passenden Aufgaben. Wähle andere Lernziele oder starte eine Lektion."
              : "Gib eine Anzahl ein."}
          </p>
        )}
        {data.session && (
          <a href="#run" className="btn">
            Laufende Runde fortsetzen
          </a>
        )}
      </section>
      {error &&
        h.errors.map((q) => (
          <button key={q.id} onClick={() => start([q.id], "Fehlertrainer")}>
            {q.prompt}
          </button>
        ))}
    </div>
  );
}
export function Deck({ data, put, id }: { data: Data; put: Save; id: string }) {
  const [group, change] = useState(id || "all"),
    [open, flip] = useState(false),
    [cursor, move] = useState(data.deck || "");
  const deck = cards.filter(
    (c) =>
      group === "all" ||
      (group === "weak" && data["card:" + c.id]?.ok === false) ||
      group === c.l.id,
  );
  const i = Math.max(
      0,
      deck.findIndex((c) => c.id === cursor),
    ),
    card = deck[i];
  function rate(ok: boolean) {
    const next = deck[(i + 1) % deck.length];
    put("card:" + card.id, { t: Date.now(), ok });
    put("deck", next.id);
    move(next.id);
    flip(false);
  }
  return (
    <div className="stack">
      <h1>Karteikarten</h1>
      <select
        aria-label="Stapel"
        value={group}
        onChange={(e) => {
          change(e.target.value);
          move("");
          flip(false);
        }}
      >
        <option value="all">Alle Begriffe ({cards.length})</option>
        <option value="weak">Schwierige Karten</option>
        {lessons.map((l) => (
          <option key={l.id} value={l.id}>
            {l.title}
          </option>
        ))}
      </select>
      {card ? (
        <>
          <div className="row">
            <small>{card.l.title}</small>
            <b>
              {i + 1} / {deck.length}
            </b>
          </div>
          <button className="flash panel" onClick={() => flip(!open)}>
            <Ember
              {...data.prefs}
              size={90}
              mood={open ? "reading" : "thinking"}
            />
            <small>{open ? card.front : "Fachbegriff"}</small>
            <span>{open ? rich(card.back) : card.front}</span>
            <small className="inline">
              <RotateCw size={16} /> Umdrehen
            </small>
          </button>
          {open && (
            <div className="row">
              <button onClick={() => rate(false)}>Nochmal üben</button>
              <button className="primary" onClick={() => rate(true)}>
                Gewusst <ArrowRight />
              </button>
            </div>
          )}
        </>
      ) : (
        <p>Hier erscheinen Karten, die du mit „Nochmal üben“ markiert hast.</p>
      )}
    </div>
  );
}
export function Stats({ data, start }: { data: Data; start: Begin }) {
  const h = historyOf(data),
    hits = h.attempts.filter((a) => a.ok).length;
  return (
    <div className="stack">
      <h1>Dein Lernstand</h1>
      <section className="panel stack">
        <h2>
          {hits} / {h.attempts.length} Versuche richtig
        </h2>
        <Meter n={hits} d={h.attempts.length} />
        <p>
          {questions.filter((q) => h.past(q).length).length} von{" "}
          {questions.length} unterschiedlichen Aufgaben bearbeitet ·{" "}
          {cards.filter((c) => data["card:" + c.id]?.ok).length} Karten gewusst
        </p>
        <p>
          Für „Sicher beherrscht“ muss jede Aufgabe zuletzt richtig sein,
          mindestens zwei davon mehrfach. Fehler verlangen zwei richtige
          Antworten in Folge.
        </p>
      </section>
      {lessons.map((l) => {
        const runs = h.runs(l),
          scores = runs.map((r) => pct(r.score, r.ids.length));
        return (
          <details key={l.id} className="panel">
            <summary>
              {l.title} · <strong>{h.level(l)}</strong>
            </summary>
            <p>{l.goal}</p>
            {runs.length > 0 && (
              <p>
                Erstmals abgeschlossen am{" "}
                {new Date(runs[0].t).toLocaleDateString("de")} ·{" "}
                {runs.length - 1} Wiederholungen · zuletzt {scores.at(-1)} % ·
                Bestwert {Math.max(...scores)} % · Ø{" "}
                {Math.round(scores.reduce((a, b) => a + b) / runs.length)} %
              </p>
            )}
            {l.questions.map((q) => {
              const log = h.past(q);
              return (
                <div className="listrow" key={q.id}>
                  <div>
                    {q.prompt}
                    <p>
                      {log.length} Versuche ·{" "}
                      {log.length
                        ? new Date(log.at(-1)!.t).toLocaleString("de")
                        : ""}{" "}
                      {log
                        .slice(-8)
                        .map((a) => (a.ok ? "✓" : "×"))
                        .join(" ")}
                    </p>
                  </div>
                  <button
                    aria-label={"Wiederholen " + q.prompt}
                    onClick={() => start([q.id], "Training")}
                  >
                    <RotateCw size={18} />
                  </button>
                </div>
              );
            })}
          </details>
        );
      })}
      <h2>Abgeschlossene Runden</h2>
      {h.results
        .slice()
        .reverse()
        .map((r) => (
          <a key={r.uid} className="listrow" href={"#result/" + r.uid}>
            {new Date(r.t).toLocaleString("de")} · {r.mode}
            <strong>
              {r.mode === "Klausur"
                ? sumPoints(r).percent +
                  " % · Note " +
                  ihk(sumPoints(r).percent).grade
                : r.score + " / " + r.ids.length}
            </strong>
          </a>
        ))}
    </div>
  );
}
