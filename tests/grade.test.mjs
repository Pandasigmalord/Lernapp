import { test } from "node:test";
import assert from "node:assert/strict";
import { grade, answered, insertAt, shuffle } from "../src/grade.ts";

test("single choice, symbols and booleans require exactly the displayed key", () => {
  for (const type of ["single", "symbol", "boolean"]) {
    const q = { type, answer: ["Nein"] };
    assert.ok(grade(q, ["Nein"]));
    for (const a of [[], ["Ja"], ["Nein", "Ja"], ["nein"]])
      assert.equal(grade(q, a), false);
  }
});
test("multi-select and error analysis require the exact set", () => {
  for (const type of ["errors", "multi"]) {
    const q = { type, answer: ["A", "B"] };
    assert.ok(grade(q, ["B", "A"]));
    for (const a of [["A"], ["A", "A"], ["A", "B", "C"], ["A", "C"], []])
      assert.equal(grade(q, a), false);
  }
});
test("per-row answers preserve ordering and repeated answer keys", () => {
  for (const type of ["match", "diagram", "connect", "table", "sort"]) {
    const q = { type, answer: ["A", "B", "B"] };
    assert.ok(grade(q, ["A", "B", "B"]));
    assert.equal(grade(q, ["B", "A", "B"]), false);
    assert.equal(answered(q, ["A", "", "B"]), false);
    assert.equal(answered(q, [, "A", "B"]), false);
  }
});
test("blanks accept case, whitespace, equivalent unicode and explicit alternatives", () => {
  const q = { type: "gap", answer: ["Rückgabe", "IT Service|Service"] };
  for (const a of [
    ["Ru\u0308ckgabe", "it  service."],
    ["RÜCKGABE  ", " Service"],
  ])
    assert.ok(grade(q, a));
  assert.equal(grade(q, ["Rückgabe", "zeitnaher Service"]), false);
});
test("open responses can be submitted but never earn machine-graded points", () => {
  for (const type of ["case", "text"]) {
    const q = { type, answer: ["Muster"] };
    assert.equal(answered(q, ["  "]), false);
    assert.equal(answered(q, ["Eigene Lösung"]), true);
    assert.equal(grade(q, ["Muster"]), false);
  }
});
test("sorting and option shuffling leave source data intact", () => {
  const arr = Object.freeze(["A", "B", "C"]);
  assert.deepEqual(insertAt(arr, "A", 2), ["B", "C", "A"]);
  assert.deepEqual(insertAt(arr, "C", 0), ["C", "A", "B"]);
  assert.deepEqual(insertAt(arr, "D", 1), ["A", "D", "B", "C"]);
  assert.deepEqual(
    shuffle(arr, () => 0),
    ["B", "C", "A"],
  );
});
