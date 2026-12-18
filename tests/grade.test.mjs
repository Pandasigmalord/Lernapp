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

import { examPoints, ihk, sumPoints } from "../src/grade.ts";
import { validEntry } from "../src/validate.ts";
test("IHK Munich decimal boundaries and rounding of practice scores", () => {
  for (const [percent, grade, label] of [
    [100, "1,0", "sehr gut"],
    [92, "1,4", "sehr gut"],
    [91, "1,5", "gut"],
    [84, "2,1", "gut"],
    [81, "2,4", "gut"],
    [80, "2,5", "befriedigend"],
    [67, "3,4", "befriedigend"],
    [66, "3,5", "ausreichend"],
    [49.5, "4,4", "ausreichend"],
    [49, "4,5", "mangelhaft"],
    [30, "5,4", "mangelhaft"],
    [29, "5,5", "ungenügend"],
    [0, "6,0", "ungenügend"],
  ]) {
    assert.deepEqual(ihk(percent), { grade, label });
  }
});
test("Partial credit per field and criterion, no points for an empty answer", () => {
  for (const type of ["sort", "table", "diagram", "match", "connect", "gap"]) {
    assert.deepEqual(
      examPoints({ type, answer: ["A", "B", "C"] }, ["A", "", "C"]),
      { earned: 2, max: 3 },
    );
  }
  const written = { type: "text", answer: ["A", "B"] };
  assert.equal(examPoints(written, [], ["A"]).earned, 0);
  assert.equal(examPoints(written, ["Text"], ["A", "A"]).earned, 1);
  for (const type of ["multi", "errors"]) {
    const q = { type, answer: ["A", "B", "C"], options: ["A", "B", "C", "D"] };
    assert.equal(examPoints(q, ["A", "B", "D"]).earned, 1);
    assert.equal(examPoints(q, q.options).earned, 0);
    assert.equal(examPoints(q, ["D"]).earned, 0);
    assert.equal(examPoints(q, q.answer).earned, 3);
  }
});
test("Old results keep their score, imports reject out-of-range points", () => {
  const r = {
    uid: "id",
    mode: "Klausur",
    lesson: "",
    loop: false,
    ids: ["a", "b"],
    i: 0,
    end: 0,
    answers: {},
    score: 1,
    correct: [true, false],
    t: 1,
  };
  const key = "result:id";
  assert.ok(validEntry(key, r));
  assert.equal(sumPoints(r).percent, 50);
  const graded = {
    ...r,
    points: [
      { earned: 4, max: 4 },
      { earned: 3, max: 6 },
    ],
  };
  assert.ok(validEntry(key, graded));
  assert.equal(sumPoints(graded).percent, 70);
  assert.equal(sumPoints(graded, (i) => i === 0).earned, 4);
  for (const bad of [
    [],
    [{}, {}],
    [
      { earned: 7, max: 4 },
      { earned: 0, max: 1 },
    ],
  ]) {
    assert.equal(validEntry(key, { ...r, points: bad }), false);
  }
});
