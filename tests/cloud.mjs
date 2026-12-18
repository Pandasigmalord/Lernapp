// Run only against an ephemeral PostgreSQL instance; PGlite is a dev-only dependency.
import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const db = new PGlite();
const a = "11111111-2222-4333-8111-888888888888";
const b = "22222222-2222-4333-8111-888888888888";
await db.exec(`
create role authenticated;
create role anon;
create schema auth;
create table auth.users(id uuid primary key);
insert into auth.users values ('${a}'), ('${b}');
create function auth.uid() returns uuid language sql stable as $$
 select current_setting('request.jwt.claim.sub',true)::uuid
$$;
grant usage on schema auth to authenticated;
`);
await db.exec(
  await readFile("supabase/migrations/202612170001_progress.sql", "utf8"),
);
function uid(id) {
  return db.exec(`set role authenticated; set request.jwt.claim.sub='${id}'`);
}
async function sync(
  owner,
  epoch = null,
  cursor = 0,
  changes = [],
  reset = false,
) {
  const r = await db.query(
    "select public.lernapp_sync($1,$2,$3,$4,$5) as data",
    [owner, epoch, cursor, JSON.stringify(changes), reset],
  );
  return r.rows[0].data;
}
await db.exec("set role anon");
await assert.rejects(sync(a), /permission denied/);
await uid(a);
const { epoch } = await sync(a);
const changes = [
  { key: "draft", rev: 0, value: "fresh" },
  { key: "attempt:1", rev: 0, value: { ok: true } },
];
const saved = await sync(a, epoch, 0, changes);
assert.equal(saved.cursor, 2);
assert.equal(saved.items.length, 2);
assert.deepEqual(await sync(a, epoch, 0, changes), saved);
await assert.rejects(
  sync(a, epoch, 0, [{ key: "draft", rev: 1, value: "future" }]),
  /invalid change/,
);
await assert.rejects(
  sync(a, epoch, 2, [{ key: "draft", rev: 1 }]),
  /invalid change/,
);
await assert.rejects(
  sync(a, epoch, 2, Array(101).fill(changes[0])),
  /invalid batch/,
);
await assert.rejects(
  sync(a, epoch, 2, [{ key: "oversize", rev: 0, value: "x".repeat(524289) }]),
  /check constraint/,
);
assert.equal((await sync(a, epoch, 2)).cursor, 2);
await uid(b);
const other = await sync(b);
assert.deepEqual(other.items, []);
await assert.rejects(sync(a), /privilege|permission/);
assert.deepEqual((await db.query("select * from lernapp.entries")).rows, []);
assert.deepEqual(
  (await db.query("select * from lernapp.state where owner=$1", [a])).rows,
  [],
);
assert.equal(
  (await db.query("update lernapp.state set revision=0 where owner=$1", [a]))
    .affectedRows,
  0,
);
assert.equal((await db.query("delete from lernapp.entries")).affectedRows, 0);
assert.equal(
  (await db.query("update lernapp.entries set value='null'")).affectedRows,
  0,
);
await assert.rejects(
  db.exec(`insert into lernapp.entries values ('${a}','x','1',4)`),
  /row-level security/,
);
await uid(a);
const stale = await sync(a, epoch, 0, [
  { key: "draft", rev: 0, value: "stale" },
  { key: "attempt:2", rev: 0, value: true },
]);
assert.equal(stale.cursor, 3);
assert.equal(stale.items.find((r) => r.key === "draft").value, "fresh");
const tombstone = await sync(a, epoch, 3, [
  { key: "draft", rev: 1, value: null },
]);
assert.deepEqual(tombstone.items, [{ key: "draft", rev: 4, value: null }]);
await assert.rejects(sync(a, epoch, 0, [], true), /sync before reset/);
const reset = await sync(a, epoch, 4, [], true);
assert.notEqual(reset.epoch, epoch);
assert.deepEqual(await sync(a, epoch, 4, changes), { reset: true });
assert.deepEqual((await sync(a)).items, []);
await db.close();
console.log(
  "PASS PostgreSQL: RLS, RPC, replay, conflicts, independent writes, deletion",
);
