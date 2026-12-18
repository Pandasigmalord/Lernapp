import { test } from "node:test";
import assert from "node:assert/strict";
import { c1, c2, c3, c6 } from "../src/basics.ts";
import { c4, c5 } from "../src/advanced.ts";
import { grade, free } from "../src/grade.ts";
import { validEntry } from "../src/validate.ts";
import { layout } from "../src/graphLayout.ts";
const all = [c1, c2, c3, c4, c5, c6];
const keys = new Set();
function unique(id) {
  assert.ok(id && !keys.has(id), id);
  keys.add(id);
}
for (const c of all)
  test(c.title, () => {
    unique(c.id);
    for (const lesson of c.lessons) {
      unique(lesson.id);
      assert.ok(
        lesson.cards.length &&
          lesson.sections.length &&
          lesson.questions.length >= 2,
      );
      for (const [term] of lesson.cards) {
        const id = "card:" + lesson.id + ":" + term;
        unique(id);
        assert.ok(id.length <= 200);
      }
      for (const q of lesson.questions) {
        unique(q.id);
        assert.ok(q.source && q.why && q.answer.length, q.id);
        if (!free(q))
          assert.ok(
            grade(
              q,
              q.answer.map((x) => x.split("|")[0]),
            ),
            q.id,
          );
        if (q.options && q.type !== "gap")
          for (const a of q.answer)
            assert.ok(q.options.includes(a), q.id + " " + a);
        if (q.rows) assert.equal(q.rows.length, q.answer.length, q.id);
      }
      for (const g of [...lesson.sections, ...lesson.questions]
        .flatMap((s) => [s.graph, s.solutionGraph, s.examGraph])
        .filter(Boolean)) {
        const ids = g.nodes.map((n) => n.id);
        assert.equal(new Set(ids).size, ids.length);
        for (const [a, b] of g.edges)
          assert.ok(ids.includes(a) && ids.includes(b), a + b);
        assert.ok(!JSON.stringify(layout(g)).includes("NaN"));
      }
    }
  });
test("Import rejects fabricated settings and invalid graph references", () => {
  assert.ok(!validEntry("prefs", { name: 123 }));
  assert.ok(
    !validEntry("graph", { kind: "epk", nodes: [], edges: [["x", "y"]] }),
  );
  assert.ok(!validEntry("session", { ids: [] }));
});

test("DataSol introduces both terms before the first classification", () => {
  const l = c1.lessons.find((l) => l.id === "ds-order");
  const q = l.questions.find((q) => q.id === "ds-effects");
  for (const term of q.options) {
    assert.ok(l.sections.some((s) => s.title.startsWith(term)));
    assert.ok(q.tip.toLowerCase().includes(term.toLowerCase()));
  }
  assert.equal(q.rows.length, 10);
});
test("All parts of an exam diagram use the same unfilled worksheet", () => {
  const qs = [c4, c5].flatMap((c) => c.lessons.flatMap((l) => l.questions));
  for (const group of ["epk-42-", "bpmn-53-"]) {
    const parts = qs.filter(
      (q) => q.id.startsWith(group) && q.type === "diagram",
    );
    assert.equal(parts.length, 3);
    const sheet = parts[0].examGraph;
    for (const q of parts) {
      assert.deepEqual(q.examGraph, sheet);
      for (const row of q.rows) {
        const id = row.split(" · ")[0];
        assert.ok(
          sheet.nodes.some((n) => n.id === id && n.label === id) ||
            sheet.edges.some((e) => e[2] === id),
          id,
        );
      }
    }
  }
});
