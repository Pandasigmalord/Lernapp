import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ChevronRight,
  BookOpen,
  House,
  Layers,
  RotateCcw,
  ChartNoAxesColumn,
  Settings2,
  ClipboardCheck,
  Workflow,
  GraduationCap,
  Menu,
  X,
  CheckCheck,
  Target,
  HardDrive,
  BookOpenCheck,
  CircleCheck,
  Cloud,
  Lightbulb,
  ScanSearch,
} from "lucide-react";
import { useStore } from "./store";
import {
  courses,
  lessons,
  chapters,
  historyOf,
  pct,
  question,
  type Session,
} from "./catalog";
import { Training, Deck, Stats, type Begin } from "./Training";
import { Runner, Report, go, Meter } from "./Runner";
import { Diagram, Editor } from "./Graph";
import Ember from "./Ember";
import Sky from "./scenery";
import Simulation from "./Simulation";
import "./base.css";
import "./app.css";
const links = [
  ["home", "Übersicht", House],
  ["courses", "Kurse", BookOpen],
  ["review", "Wiederholen", RotateCcw],
  ["errors", "Fehlertrainer", ScanSearch],
  ["cards", "Karteikarten", Layers],
  ["exam", "Klausur", ClipboardCheck],
  ["editor", "Diagramme", Workflow],
  ["stats", "Statistik", ChartNoAxesColumn],
  ["settings", "Einstellungen", Settings2],
] as const;
function rich(s: string) {
  const terms =
    /(\b(?:BPMN|ePK|WKD|XOR|AND|OR|SLA|ISO 9001|Vertrieb|Serviceauftrag|Liefertermin|Urlaubsvertretung|Vertretung|Vertrag|Störung|Schnittstelle|Ticket|Kundenzufriedenheit|Bearbeitungsstand|Verantwortung|Freigabe|DataSol|[A-ZÄÖÜ][a-zäöüß]*(?:prozess(?:e|en)?|zeit(?:en)?|organisation|fluss|auslastung|ziel(?:e)?|management)|Gateway[s]?|Funktion(?:en)?|Ereignis(?:se)?|Aktivität(?:en)?|Pool[s]?|Lane[s]?|Leitbild|Prozess(?:e)?|Puffer|Kontrollfluss|Wertschöpfung|Organisationseinheit(?:en)?|Informationsobjekt(?:e)?|Eingabe[n]?|Ausgabe[n]?|Ergebnis(?:se)?|Konnektor(?:en)?|Prozesswegweiser)\b|\b(?:nur|niemals|mindestens|höchstens|genau ein(?:e|en)?|gleichzeitig|entweder|wenn|sonst|oder mehrere|nicht|parallel)\b|[0-9]+(?:[.,][0-9]+)?\s*(?:%|€|Minuten|Stunden)|„[^“]+“)/g;
  return s.split(terms).map((w, i) =>
    i % 2 ? (
      <span
        className={
          /^(Ergebnis|Ausgabe|„|[0-9])/.test(w)
            ? "mint"
            : /^[a-z]/.test(w)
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
function Root() {
  const st = useStore();
  if (!st.ready) return <main>Lernraum wird geöffnet …</main>;
  if (st.login) return <div className="welcome">{st.login}</div>;
  return <App key={st.account || "guest"} st={st} />;
}
function App({ st }: { st: ReturnType<typeof useStore> }) {
  const { data, put, account, status } = st;
  const [path, route] = useState(location.hash.slice(1) || "home"),
    [menu, toggle] = useState(false);
  const [page, id = ""] = path.split("/");
  const prefs = data.prefs || { name: "", hidden: false, still: false };
  const session: Session | undefined = data.session;
  const h = historyOf(data);
  const lesson = lessons.find((l) => l.id === id);
  const course = courses.find((c) => c.id === data.course) || courses[0];
  const all = course.chapters.flatMap((c) => c.lessons);
  const last =
    all.find((l) => l.id === data.last && !h.done(l)) ||
    all.find((l) => !h.done(l)) ||
    all[0];
  const current = chapters.find((c) => c.lessons.includes(lesson || last))!;
  const completed = all.filter(h.done).length;
  const live = session && session.ids.every((x) => question.has(x));
  const resume = live ? "#run" : "#lesson/" + last.id;
  useEffect(() => {
    const change = () => {
      route(location.hash.slice(1) || "home");
      toggle(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", change);
    if ("serviceWorker" in navigator && import.meta.env.PROD)
      navigator.serviceWorker
        .register(import.meta.env.BASE_URL + "sw.js")
        .catch(() => {});
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    if (lesson && page === "lesson") {
      put("last", lesson.id);
      put("seen:" + lesson.id, Date.now());
      put("course", courses.find((c) => c.chapters.includes(current))!.id);
    }
  }, [page, id]);
  const start: Begin = (ids, mode, lesson = "", minutes = 0, loop = false) => {
    if (!ids.length || ids.some((x) => !question.has(x))) return;
    if (
      session &&
      !confirm(
        "Die laufende Runde ersetzen? Bereits gewertete Versuche bleiben erhalten.",
      )
    )
      return;
    put("session", {
      uid: crypto.randomUUID(),
      ids,
      i: 0,
      answers: {},
      end: minutes ? Date.now() + minutes * 60000 : 0,
      loop,
      mode,
      lesson,
    });
    go("run");
  };
  function pathList() {
    return course.chapters.map((c, i) => {
      const n = c.lessons.filter(h.done).length;
      return (
        <details
          key={c.id}
          className="chapter"
          open={page === "courses" && c === current}
        >
          <summary>
            <span className="num">
              {n === c.lessons.length ? (
                <CircleCheck size={18} />
              ) : (
                String(i + 1).padStart(2, "0")
              )}
            </span>
            <b>
              {c.title
                .replace(
                  "Wertschöpfungskettendiagramme",
                  "Wertschöpfungs\u00adketten\u00addiagramme",
                )
                .replace("Prozessketten", "Prozess\u00adketten")
                .replace("Ablauforganisation", "Ablauf\u00adorganisation")}
            </b>
            <span className="count">
              {n} / {c.lessons.length}
            </span>
            <ChevronRight size={17} />
          </summary>
          {c.lessons.map((l) => (
            <a key={l.id} className="listrow" href={"#lesson/" + l.id}>
              <div>
                {l.title}
                <p>
                  {h.level(l)} · {l.questions.length} Übungen
                </p>
              </div>
              <ChevronRight size={18} />
            </a>
          ))}
        </details>
      );
    });
  }
  function home() {
    const title = live ? session.mode : last.title;
    return (
      <>
        <div className="intro">
          <h1>
            {h.attempts.length ? "Willkommen zurück" : "Hallo"}
            {prefs.name ? ", " + prefs.name : ""}.
          </h1>
          <p>
            {completed === all.length
              ? "Alle Lektionen abgeschlossen. Was möchtest du auffrischen?"
              : "Was möchtest du heute lernen?"}
          </p>
        </div>
        <section className="hero">
          <Sky />
          <div className="heroTitle">
            <small>
              {course.subject} &nbsp; / &nbsp; {course.title}
            </small>
            <h2>{title}</h2>
            <p>
              {live
                ? "Aufgabe " + (session.i + 1) + " von " + session.ids.length
                : "Kapitel " +
                  (course.chapters.indexOf(current) + 1) +
                  " · " +
                  last.questions.length +
                  " Übungen"}
            </p>
            <a className="primary" href={resume}>
              {live || data.last ? "Weiterlernen" : "Lernen starten"}{" "}
              <ArrowRight size={19} />
            </a>
          </div>
          {!prefs.hidden && (
            <div className="sprite">
              <Ember size={120} {...prefs} />
            </div>
          )}
        </section>
        <div className="columns">
          <div>
            <div className="row heading">
              <h2>Lernpfad</h2>
              <a href="#courses" className="subtle">
                Alle Kurse <ChevronRight size={16} />
              </a>
            </div>
            <div className="surface">{pathList()}</div>
          </div>
          <div>
            <h2 className="heading">Fortschritt</h2>
            <div className="surface numbers">
              <div className="row">
                <b>
                  {completed} von {all.length} Lektionen
                </b>
                <strong>{pct(completed, all.length)} %</strong>
              </div>
              <Meter n={completed} d={all.length} />
              <a href="#stats" className="listrow">
                <Target size={18} />
                Sichere Lernziele{" "}
                <b>
                  {all.filter((l) => h.level(l) === "Sicher beherrscht").length}
                </b>
              </a>
              <a href="#errors" className="listrow">
                <ScanSearch size={18} />
                Offene Fehler <b>{h.errors.length}</b>
              </a>
            </div>
            <h2 className="heading">Schnellstart</h2>
            <div className="surface">
              {[links[4], links[2], links[5]].map(([url, name, Icon]) => (
                <a className="listrow" key={url} href={"#" + url}>
                  <Icon size={19} />
                  {name}
                  <ChevronRight size={16} />
                </a>
              ))}
            </div>
          </div>
        </div>
        {courses.length > 1 && courseList()}
      </>
    );
  }
  function courseList() {
    return (
      <div className="stack">
        {courses.map((c) => (
          <button
            key={c.id}
            className="row"
            onClick={() => {
              put("course", c.id);
              go("courses");
            }}
          >
            <BookOpenCheck />
            <span>
              {c.subject} · {c.field}
              <br />
              {c.title}
            </span>
            <span>{c.chapters.length} Kapitel</span>
          </button>
        ))}
      </div>
    );
  }
  function content() {
    if (page === "lesson" && lesson)
      return (
        <article className="stack">
          <a href="#courses" className="subtle">
            ← {current.title}
          </a>
          <h1>{lesson.title}</h1>
          <div className="coach">
            <Ember {...prefs} size={86} mood="reading" />
            <div>
              <small>Lernziel · {h.level(lesson)}</small>
              <p>{lesson.goal}</p>
            </div>
          </div>
          <div className="wrap">
            <button
              className="primary"
              onClick={() =>
                start(
                  lesson.questions.map((q) => q.id),
                  "Lektion",
                  id,
                )
              }
            >
              Übungen starten <ArrowRight size={18} />
            </button>
            <a className="btn" href={"#cards/" + id}>
              Karten
            </a>
            <a className="btn" href={"#review/" + id}>
              Wiederholen
            </a>
          </div>
          <div className="legend">
            <span className="lilac">Fachbegriff</span>
            <span className="amber">Bedingung</span>
            <span className="mint">Ergebnis & Beispiel</span>
          </div>
          {lesson.sections.map((s, i) => (
            <section className="panel stack" key={i}>
              <h2>{s.title}</h2>
              <p className="prose">{rich(s.body)}</p>
              {s.graph && <Diagram graph={s.graph} />}
            </section>
          ))}
          {lesson.simulation && (
            <Simulation load={data.load ?? 85} set={(n) => put("load", n)} />
          )}
          <div className="note stack">
            <strong className="inline">
              <Lightbulb size={18} /> Auf den Punkt
            </strong>
            {richText(lesson.summary)}
          </div>
          <button
            className="primary"
            onClick={() =>
              start(
                lesson.questions.map((q) => q.id),
                "Lektion",
                id,
              )
            }
          >
            {lesson.questions.length} Übungen starten <ArrowRight />
          </button>
          <details>
            <summary>Einzelne Aufgabe wählen</summary>
            {lesson.questions.map((q) => (
              <button
                className="listrow"
                key={q.id}
                onClick={() => start([q.id], "Training")}
              >
                {q.prompt}
              </button>
            ))}
          </details>
          <p>
            Grundlage · Arbeitsblatt LS 01,{" "}
            {Array.from(new Set(lesson.questions.map((q) => q.source))).join(
              " · ",
            )}
            . Erklärungen und Lösungsvorschläge sind didaktisch aufbereitet.
          </p>
        </article>
      );
    switch (page) {
      case "courses":
        return (
          <div className="stack">
            <h1>Kurse</h1>
            {courseList()}
            <h2>{course.title}</h2>
            <div className="surface">{pathList()}</div>
            <button
              onClick={() =>
                start(
                  all.flatMap((l) => l.questions.map((q) => q.id)),
                  "Gesamtkurs",
                )
              }
            >
              Gesamten Kurs üben
            </button>
            <a className="btn" href="#plan">
              Planspiel zur Auslastung
            </a>
          </div>
        );
      case "plan":
        return (
          <Simulation load={data.load ?? 85} set={(n) => put("load", n)} />
        );
      case "review":
      case "errors":
      case "exam":
        return <Training data={data} start={start} page={page} id={id} />;
      case "run":
        return <Runner data={data} put={put} />;
      case "stats":
        return <Stats data={data} start={start} />;
      case "cards":
        return <Deck data={data} put={put} id={id} />;
      case "result":
        return (
          <Report
            r={data["result:" + id]}
            data={data}
            replay={(r) => start(r.ids, r.mode, r.lesson, 0, false)}
          />
        );
      case "editor":
        return (
          <div className="stack">
            <h1>Diagramme</h1>
            <Editor value={data.graph} onChange={(v) => put("graph", v)} />
          </div>
        );
      case "settings":
        return (
          <div className="stack">
            <h1>Einstellungen</h1>
            <section className="panel stack">
              <label>
                Dein Anzeigename
                <input
                  maxLength={32}
                  placeholder="Optional"
                  value={prefs.name}
                  onChange={(e) =>
                    put("prefs", { ...prefs, name: e.target.value })
                  }
                />
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={!prefs.hidden}
                  onChange={() =>
                    put("prefs", { ...prefs, hidden: !prefs.hidden })
                  }
                />
                Ember anzeigen
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={!prefs.still}
                  onChange={() =>
                    put("prefs", { ...prefs, still: !prefs.still })
                  }
                />
                Ember animieren
              </label>
            </section>
            {st.settings}
          </div>
        );
      default:
        return home();
    }
  }
  return (
    <div
      className="shell"
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false);
      }}
    >
      <aside className={menu ? "expanded" : ""}>
        <div className="row">
          <a href="#home" className="logo" onClick={() => toggle(false)}>
            <GraduationCap size={30} /> Lernapp
          </a>
          <button
            className="menu"
            aria-label="Menü"
            aria-expanded={menu}
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
        <nav>
          {links.map(([url, name, Icon]) => (
            <a
              key={url}
              href={"#" + url}
              aria-current={
                page === url || (page === "lesson" && url === "courses")
                  ? "page"
                  : undefined
              }
              onClick={() => toggle(false)}
            >
              <Icon size={20} />
              {name}
              {url === "errors" && h.errors.length > 0 && (
                <b>{h.errors.length}</b>
              )}
            </a>
          ))}
        </nav>
        <a href="#settings" className="profile" onClick={() => toggle(false)}>
          {account ? <Cloud size={19} /> : <HardDrive size={19} />}
          <div>
            {account ? "GitHub-Konto" : "Gastmodus"}
            <p>{status}</p>
          </div>
        </a>
      </aside>
      <main className={page === "home" ? "dashboard" : ""}>
        <div className="mobileStatus">
          {account ? "GitHub" : "Gast"} · {status}
        </div>
        {live && page !== "home" && page !== "run" && (
          <a href="#run" className="resume">
            {session.mode} fortsetzen · {session.i + 1}/{session.ids.length} →
          </a>
        )}
        <div key={path}>{content()}</div>
      </main>
    </div>
  );
}
function richText(s: string) {
  return <div>{rich(s)}</div>;
}
createRoot(document.getElementById("root")!).render(<Root />);
