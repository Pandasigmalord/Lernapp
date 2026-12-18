import { useEffect, useState } from "react";
import { ArrowRight, Timer, CheckCircle2 } from "lucide-react";
import { Question } from "./Question";
import { grade, free, answered, shuffle } from "./grade";
import Ember from "./Ember";
import {
  chapters,
  lessons,
  question,
  parent,
  pct,
  type Result,
  type Session,
  type Data,
  type Attempt,
  historyOf,
} from "./catalog";
export type Save = (k: string, v: any) => void;
export function go(path: string) {
  location.hash = path;
  window.scrollTo(0, 0);
}
export function Meter({ n, d }: { n: number; d: number }) {
  return (
    <div
      className="bar"
      role="progressbar"
      aria-label="Fortschritt"
      aria-valuenow={pct(n, d)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div style={{ width: pct(n, d) + "%" }} />
    </div>
  );
}
function Countdown({ end, expire }: { end: number; expire: () => void }) {
  const left = () => Math.max(0, Math.ceil((end - Date.now()) / 1000));
  const [n, set] = useState(left);
  useEffect(() => {
    const tick = () => {
      set(left());
      if (!left()) expire();
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [end, expire]);
  return (
    <strong className="inline">
      <Timer size={18} />
      {Math.floor(n / 60)}:{String(n % 60).padStart(2, "0")}
    </strong>
  );
}
export function Runner({ data, put }: { data: Data; put: Save }) {
  const s: Session = data.session;
  const [checks, tick] = useState<string[]>([]);
  const [reveal, show] = useState(false);
  if (!s || s.ids.some((id) => !question.has(id)))
    return (
      <a className="btn" href="#review">
        Neue Runde auswählen
      </a>
    );
  const { i, ids, answers, uid, mode } = s;
  const q = question.get(ids[i])!,
    a = answers[q.id] || [],
    exam = mode === "Klausur",
    manual = free(q);
  const key = (j: number) => "attempt:" + uid + ":" + j;
  const current: Attempt = data[key(i)],
    marked = !!current && !exam;
  const end = i === ids.length - 1;
  function update(changes: Partial<Session>) {
    put("session", { ...s, ...changes });
  }
  function mark(j: number, ok: boolean) {
    const id = ids[j];
    put(key(j), { t: Date.now(), id, a: answers[id] || [], ok, mode });
  }
  function finish() {
    const correct = ids.map((id, j) =>
      exam ? grade(question.get(id)!, answers[id] || []) : !!data[key(j)]?.ok,
    );
    if (exam) correct.forEach((ok, j) => mark(j, ok));
    put("result:" + uid, {
      ...s,
      t: Date.now(),
      score: correct.filter(Boolean).length,
      correct,
    });
    put("session", null);
    go("result/" + uid);
  }
  function next(index: number) {
    tick([]);
    show(false);
    update({ i: index });
    window.scrollTo(0, 0);
  }
  function advance() {
    if (!end) return next(i + 1);
    if (!s.loop) return finish();
    finish();
    put("session", {
      ...s,
      i: 0,
      answers: {},
      uid: crypto.randomUUID(),
      ids: shuffle(ids),
    });
    go("run");
  }
  const previous = data[key(i - 1)];
  const prior = historyOf(data).past(q).at(-2);
  const mood = exam
    ? "idle"
    : marked
      ? current.ok
        ? "happy"
        : previous && !previous.ok
          ? "encouraging"
          : "sad"
      : q.level === 3
        ? "thinking"
        : "idle";
  const solved = answered(q, a);
  return (
    <div className="stack">
      <div className="row">
        <small>
          {mode} · {i + 1} / {ids.length}
          {s.loop ? " · Endlos" : ""}
        </small>
        {exam && s.end > 0 && <Countdown end={s.end} expire={finish} />}
        <a className="btn" href="#home">
          Pause{exam && s.end ? " (Zeit läuft)" : ""}
        </a>
      </div>
      <Meter n={i + (marked ? 1 : 0)} d={ids.length} />
      <section className="panel stack">
        <div className="coach">
          <Ember size={72} mood={mood} {...data.prefs} />
          <b role="status">
            {exam
              ? "Die Auswertung bekommst du nach der Abgabe."
              : marked
                ? current.ok
                  ? prior && !prior.ok
                    ? "Diesmal richtig! Das hast du dir gemerkt."
                    : historyOf(data).past(q).length > 1
                      ? "Das sitzt langsam!"
                      : "Richtig gelöst!"
                  : "Noch nicht ganz. Schau dir die Erklärung an."
                : parent.get(q.id)?.title}
          </b>
        </div>
        <Question
          key={uid + i}
          q={q}
          value={a}
          feedback={marked || reveal}
          onChange={(v) => {
            if (!s.end || Date.now() < s.end)
              update({ answers: { ...answers, [q.id]: v } });
          }}
        />
        {manual && reveal && !marked && (
          <div className="stack">
            <b>Selbstbewertung · Welche Punkte hast du genannt?</b>
            {q.answer.map((c) => (
              <label key={c} className="check">
                <input
                  type="checkbox"
                  checked={checks.includes(c)}
                  onChange={() =>
                    tick(
                      checks.includes(c)
                        ? checks.filter((x) => x !== c)
                        : [...checks, c],
                    )
                  }
                />
                {c}
              </label>
            ))}
            <button
              className="primary"
              onClick={() => mark(i, checks.length === q.answer.length)}
            >
              Übernehmen · {checks.length} / {q.answer.length} Kriterien
            </button>
          </div>
        )}
        {exam ? (
          <>
            <div className="row">
              <button disabled={!i} onClick={() => next(i - 1)}>
                Zurück
              </button>
              {!end && (
                <button className="primary" onClick={() => next(i + 1)}>
                  Weiter <ArrowRight />
                </button>
              )}
              <button
                onClick={() => {
                  if (
                    confirm("Jetzt abgeben? Offene Aufgaben zählen als falsch.")
                  )
                    finish();
                }}
              >
                Klausur abgeben
              </button>
            </div>
            <div className="wrap">
              {ids.map((id, j) => (
                <button
                  key={id}
                  aria-current={j === i ? "step" : undefined}
                  onClick={() => next(j)}
                >
                  {j + 1}
                  {answered(question.get(id)!, answers[id] || []) && (
                    <CheckCircle2 size={16} />
                  )}
                </button>
              ))}
            </div>
          </>
        ) : marked ? (
          <div className="row">
            <button
              onClick={() => {
                put("attempt:" + crypto.randomUUID(), current);
                put(key(i), null);
                show(false);
                tick([]);
                update({ answers: { ...answers, [q.id]: [] } });
              }}
            >
              Nochmal lösen
            </button>
            <button className="primary" onClick={advance}>
              {end && !s.loop ? "Auswerten" : "Weiter"} <ArrowRight />
            </button>
          </div>
        ) : (
          !reveal && (
            <button
              className="primary"
              disabled={!solved}
              onClick={() => (manual ? show(true) : mark(i, grade(q, a)))}
            >
              {manual ? "Mit Musterlösung vergleichen" : "Antwort prüfen"}
            </button>
          )
        )}
        {s.loop && (
          <button
            onClick={() => {
              put("session", null);
              go("stats");
            }}
          >
            Training beenden
          </button>
        )}
      </section>
    </div>
  );
}
export function Report({
  r,
  data,
  replay,
}: {
  r: Result;
  data: Data;
  replay: (s: Session) => void;
}) {
  if (!r) return <a href="#stats">Zur Statistik</a>;
  const total = r.ids.length,
    ratio = pct(r.score, total);
  const h = historyOf(data),
    old = h.results.filter(
      (x) => x.t < r.t && x.mode === r.mode && x.lesson === r.lesson,
    );
  const priority = lessons
    .flatMap((l) => {
      const failed = r.ids.filter(
        (id, j) => parent.get(id) === l && !r.correct[j],
      );
      return failed.length ? [{ l, failed }] : [];
    })
    .sort((a, b) => b.failed.length - a.failed.length);
  const complete = chapters.find(
    (c) => c.lessons.some((l) => l.id === r.lesson) && c.lessons.every(h.done),
  );
  const record =
    old.length > 0 && old.every((x) => pct(x.score, x.ids.length) < ratio);
  const mood =
    r.mode === "Klausur" && ratio >= 70
      ? "celebrating"
      : record
        ? "surprised"
        : ratio >= 70
          ? "excited"
          : "encouraging";
  return (
    <div className="stack">
      <section className="panel stack">
        <div className="row">
          <div>
            <small>{r.mode} · Auswertung</small>
            <h1>{ratio} %</h1>
            <p>
              {r.score} von {total} Punkten
            </p>
          </div>
          <Ember size={120} mood={mood} {...data.prefs} />
        </div>
        <Meter n={r.score} d={total} />
        <h2>
          {record
            ? "Neuer persönlicher Bestwert!"
            : ratio === 100
              ? "Alles richtig!"
              : ratio >= 70
                ? "Stark gemacht!"
                : "Bleib dran. Jeder Versuch hilft."}
        </h2>
        <p>
          Ein Punkt pro vollständig gelöster Aufgabe.{" "}
          {r.mode !== "Klausur" &&
            "Freitext zählt nach deiner Selbstbewertung."}
        </p>
        <div className="wrap">
          <button className="primary" onClick={() => replay(r)}>
            Runde wiederholen
          </button>
          <a href="#errors" className="btn">
            Fehlertrainer
          </a>
          <a href="#courses" className="btn">
            Lernpfad
          </a>
        </div>
      </section>
      {complete && (
        <strong className="inline">
          <CheckCircle2 size={20} />
          Kapitel abgeschlossen · {complete.title}
        </strong>
      )}
      {priority.length > 0 && (
        <section className="panel stack">
          <h2>Hier lohnt sich eine Wiederholung</h2>
          {priority.map(({ l, failed }) => (
            <a className="listrow" key={l.id} href={"#review/" + l.id}>
              <div>
                {l.title}
                <p>
                  {failed.length} Fehler · {l.goal}
                </p>
              </div>
              <ArrowRight size={18} />
            </a>
          ))}
        </section>
      )}
      <h2>Deine Antworten</h2>
      {r.ids.map((id, i) => {
        const q = question.get(id);
        if (!q) return null;
        return (
          <details className="panel" key={id}>
            <summary>
              <small>{r.correct[i] ? "✓ Richtig" : "Wiederholen"}</small> ·{" "}
              {q.prompt}
            </summary>
            <Question
              q={q}
              value={r.answers[id] || []}
              onChange={() => {}}
              feedback
            />
            <a className="btn" href={"#lesson/" + parent.get(id)?.id}>
              Zur Lektion · {parent.get(id)?.title}
            </a>
          </details>
        );
      })}
    </div>
  );
}
