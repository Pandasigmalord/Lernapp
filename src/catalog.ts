import { c1, c2, c3, c6 } from "./basics";
import { c4, c5 } from "./advanced";
import type { Course, Lesson, Q } from "./types";
import { shuffle, free } from "./grade";
export const courses: Course[] = [
  {
    id: "ablauf",
    subject: "BGP",
    field: "LF 6 · Serviceanfragen bearbeiten",
    title: "Ablauforganisation",
    chapters: [c1, c2, c3, c4, c5, c6],
  },
];
export const chapters = courses.flatMap((c) => c.chapters);
export const lessons = chapters.flatMap((c) => c.lessons);
export const questions = lessons.flatMap((l) => l.questions);
export const question = new Map(questions.map((q) => [q.id, q]));
export const parent = new Map(
  lessons.flatMap((l) => l.questions.map((q) => [q.id, l] as const)),
);
export const cards = lessons.flatMap((l) =>
  l.cards.map(([front, back]) => ({ id: l.id + ":" + front, l, front, back })),
);
export type Attempt = {
  id: string;
  t: number;
  ok: boolean;
  a: string[];
  mode: string;
};
export type Session = {
  uid: string;
  ids: string[];
  i: number;
  answers: Record<string, string[]>;
  end: number;
  minutes?: number;
  loop: boolean;
  mode: string;
  lesson: string;
  // Present only after submitting an exam with written answers.
  review?: Record<string, string[]>;
};
export type Result = Session & {
  t: number;
  score: number;
  correct: boolean[];
  points?: { earned: number; max: number }[];
};
export type Data = Record<string, any>;
export const list = <T extends { t: number }>(data: Data, key: string): T[] =>
  Object.entries(data)
    .filter(([k]) => k.startsWith(key + ":"))
    .map(([, v]) => v)
    .sort((a, b) => a.t - b.t);
export const pct = (n: number, d: number) =>
  d ? Math.round((n / d) * 100) : 0;
export function historyOf(data: Data) {
  const attempts = list<Attempt>(data, "attempt");
  const byId = new Map<string, Attempt[]>();
  for (const a of attempts) {
    const arr = byId.get(a.id) || [];
    arr.push(a);
    byId.set(a.id, arr);
  }
  const past = (q: Q) => byId.get(q.id) || [];
  const weak = (q: Q) =>
    past(q).some((a) => !a.ok) &&
    past(q)
      .slice(-2)
      .some((a) => !a.ok);
  const errors = questions
    .filter(weak)
    .sort(
      (x, y) =>
        past(y).filter((a) => !a.ok).length -
        past(x).filter((a) => !a.ok).length,
    );
  const results = list<Result>(data, "result");
  const runs = (l: Lesson) => results.filter((r) => r.lesson === l.id);
  const done = (l: Lesson) => runs(l).length > 0;
  function level(l: Lesson) {
    const n = l.questions.filter((q) => past(q).at(-1)?.ok).length;
    if (l.questions.some(weak)) return "Wiederholung empfohlen";
    if (
      n >= 2 &&
      n === l.questions.length &&
      l.questions.filter((q) => past(q).filter((a) => a.ok).length >= 2)
        .length >= 2
    )
      return "Sicher beherrscht";
    if (n >= 2 && n >= l.questions.length / 2) return "Grundlagen verstanden";
    if (data["seen:" + l.id] || n) return "In Bearbeitung";
    return "Noch nicht begonnen";
  }
  return { attempts, errors, past, runs, results, done, level };
}
export function examPool(pool: Q[], includeWritten = false) {
  const groups = chapters.map((c) =>
    shuffle(
      c.lessons.flatMap((l) =>
        l.questions
          .filter((q) => pool.includes(q) && (includeWritten || !free(q)))
          .map((q) => q.id),
      ),
    ),
  );
  const out: string[] = [];
  while (groups.some((g) => g.length))
    out.push(...shuffle(groups.flatMap((g) => g.splice(0, 1))));
  return out;
}
