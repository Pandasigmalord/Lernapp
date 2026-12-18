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
