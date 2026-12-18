import { test } from "node:test";
import assert from "node:assert/strict";
import {
  blank,
  values,
  batch,
  write,
  combine,
  reconcile,
  loadJournal,
  imported,
} from "../src/journal.ts";
const valid = (key, v) =>
  key.startsWith("attempt:") || (key === "draft" && typeof v === "string");
const initial = () => ({ ...blank(), epoch: "e" });
const snapshot = (items, cursor = 1) => ({ epoch: "e", cursor, items });
test("Guest data survives reload and migrates portable v1; import preserves existing drafts", () => {
  let j = blank();
  write(j, "draft", "draft answer", false);
  const raw = JSON.stringify(j);
  const backup = JSON.stringify({
    app: "Lernapp",
    version: 1,
    data: values(j),
  });
  assert.deepEqual(
    values(loadJournal(raw, valid)),
    values(loadJournal(backup, valid)),
  );
  let cloud = combine(initial(), { draft: "new cloud answer" });
  cloud = combine(cloud, imported(backup, valid));
  assert.equal(cloud.rows.draft.value, "new cloud answer");
  write(j, "draft", null, false);
  assert.deepEqual(values(j), {});
});
test("Malformed or unsafe JSON is rejected before use", () => {
  for (const sample of [
    "{",
    '{"app":"Lernapp","version":2,"data":{}}',
    '{"app":"Lernapp","version":1,"data":{"draft":4}}',
    '{"app":"Lernapp","version":1,"data":{"attempt:1":{"__proto__":{}}}}',
    '{"app":"Lernapp","version":1,"data":{"attempt:1":{"access_token":"fake"}}}',
  ]) {
    assert.throws(() => imported(sample, valid));
  }
});
test("Offline changes wait for initial pull and independent attempts merge", () => {
  let j = blank();
  write(j, "attempt:1", { ok: false }, true);
  assert.equal(batch(j).length, 0);
  j = reconcile(
    j,
    snapshot([{ key: "attempt:2", rev: 1, value: { ok: true } }]),
    [],
    valid,
  );
  assert.equal(batch(j).length, 1);
  assert.equal(Object.keys(values(j)).length, 2);
  const sent = batch(j);
  j = reconcile(j, snapshot([{ ...sent[0], rev: 2 }], 2), sent, valid);
  assert.deepEqual(batch(j), []);
  assert.throws(() => reconcile(j, snapshot([]), [], valid));
  assert.throws(() =>
    reconcile(j, { ...snapshot([], 3), epoch: "new" }, [], valid),
  );
});
test("Concurrent edits remain available until a conflict is resolved", () => {
  let j = initial();
  write(j, "draft", "mine", true);
  j = reconcile(
    j,
    snapshot([{ key: "draft", rev: 1, value: "other" }]),
    batch(j),
    valid,
  );
  assert.equal(j.rows.draft.value, "mine");
  assert.equal(j.rows.draft.conflict.value, "other");
  assert.deepEqual(batch(j), []);
  assert.deepEqual(loadJournal(JSON.stringify(j), valid), j);
});
test("Changes typed during a sync are sent with the new revision", () => {
  let j = initial();
  write(j, "draft", "a", true);
  const sent = batch(j);
  write(j, "draft", "ab", true);
  j = reconcile(
    j,
    snapshot([{ key: "draft", rev: 1, value: "a" }]),
    sent,
    valid,
  );
  assert.deepEqual(batch(j), [{ key: "draft", rev: 1, value: "ab" }]);
});
