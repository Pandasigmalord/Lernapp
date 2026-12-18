import type { Q } from "./types";

export const free = (q: Q) => q.type === "text" || q.type === "case";
export const many = (q: Q) => q.type === "multi" || q.type === "errors";

// A blank accepts explicit, teacher-supplied alternatives. Never apply
// natural-language heuristics to case analyses or other open answers.
function normalize(s: string) {
  return s
    .normalize("NFC")
    .trim()
    .replace(/[.,!?]+$/u, "")
    .trim()
    .replace(/\s+/gu, " ")
    .toLocaleLowerCase("de");
}
export function fits(q: Q, i: number, entry = "") {
  const target = q.answer[i];
  if (!entry.trim() || !target) return false;
  return q.type === "gap"
    ? target.split("|").some((word) => normalize(word) === normalize(entry))
    : target === entry;
}

export function answered(q: Q, value: string[]) {
  if (many(q)) return value.some((item) => !!item?.trim());
  const required = free(q) ? 1 : q.answer.length;
  return (
    required > 0 &&
    value.length === required &&
    Array.from(value).every((item) => !!item?.trim())
  );
}

export function grade(q: Q, value: string[]): boolean {
  if (free(q) || !answered(q, value) || q.answer.length !== value.length)
    return false;
  if (many(q))
    return (
      new Set(value).size === value.length &&
      q.answer.every((item) => value.includes(item))
    );
  return q.answer.every((_, i) => fits(q, i, value[i]));
}

export function shuffle(items: readonly string[], random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Inserting from the palette and reordering the sequence use the same path.
export function insertAt(list: string[], item: string, at: number) {
  const next = list.filter((entry) => entry !== item);
  next.splice(Math.max(0, at), 0, item);
  return next;
}

// Untergrenzen für 1,0 bis 6,0 aus dem dezimalen Schlüssel der IHK München.
// Nur die Umrechnung auf 100 Punkte und die Teilpunkte sind App-Regeln.
const thresholds = [
  100, 98, 96, 94, 92, 91, 90, 89, 88, 87, 85, 84, 83, 82, 81, 79, 78, 77, 75,
  74, 72, 71, 70, 68, 67, 65, 63, 62, 60, 58, 56, 55, 53, 51, 50, 48, 46, 44,
  42, 40, 38, 36, 34, 32, 30, 25, 20, 15, 10, 5, 0,
];
export function ihk(percent: number) {
  const rounded = Math.round(Math.max(0, Math.min(100, percent)));
  const index = thresholds.findIndex((min) => rounded >= min);
  const label = [
    "sehr gut",
    "gut",
    "befriedigend",
    "ausreichend",
    "mangelhaft",
    "ungenügend",
  ][Math.floor((index + 5) / 10)];
  return { grade: ((10 + index) / 10).toFixed(1).replace(".", ","), label };
}

export function examPoints(q: Q, value: string[], criteria: string[] = []) {
  const max = q.answer.length;
  if (free(q))
    return {
      max,
      earned: answered(q, value)
        ? q.answer.filter((c) => criteria.includes(c)).length
        : 0,
    };
  if (many(q)) {
    const selected = new Set(value);
    if (
      q.options &&
      q.options.length > max &&
      selected.size >= q.options.length
    )
      return { max, earned: 0 };
    const hits = q.answer.filter((c) => selected.has(c)).length;
    return { max, earned: Math.max(0, hits - (selected.size - hits)) };
  }
  return {
    max,
    earned: q.answer.filter((_, i) => fits(q, i, value[i])).length,
  };
}

type Scores = {
  correct: boolean[];
  points?: { earned: number; max: number }[];
};
export function sumPoints(
  r: Scores,
  include: (i: number) => boolean = () => true,
) {
  let earned = 0,
    max = 0;
  r.correct.forEach((ok, i) => {
    if (!include(i)) return;
    // Older runs retain the original one point per completed task.
    earned += r.points?.[i].earned ?? Number(ok);
    max += r.points?.[i].max ?? 1;
  });
  return { earned, max, percent: max ? Math.round((100 * earned) / max) : 0 };
}
