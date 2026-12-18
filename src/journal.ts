export type Data = Record<string, any>;
type Item = {
  value: any;
  rev: number;
  dirty?: boolean;
  conflict?: { value: any };
};
export type Journal = {
  schema: 1;
  epoch: string | null;
  cursor: number;
  rows: Record<string, Item>;
};
export type Change = { key: string; rev: number; value: any };
export type Validator = (key: string, value: any) => boolean;
export const blank = (): Journal => ({
  schema: 1,
  epoch: null,
  cursor: 0,
  rows: {},
});
export function values(j: Journal): Data {
  return Object.fromEntries(
    Object.entries(j.rows)
      .filter(([, r]) => r.value !== null)
      .map(([k, r]) => [k, r.value]),
  );
}

function check(ok: unknown): asserts ok {
  if (!ok) throw Error("Ungültiger Lernstand");
}
const plain = (x: any) =>
  x !== null && typeof x === "object" && !Array.isArray(x);
const reserved =
  /^(?:__proto__|constructor|prototype|access_token|provider_token|refresh_token|client_secret|authorization|password)$/i;
function safe(x: any, depth = 0) {
  check(depth < 30);
  if (
    x === null ||
    typeof x === "boolean" ||
    (typeof x === "string" && !x.includes("\0")) ||
    (typeof x === "number" && Number.isFinite(x))
  )
    return;
  check(typeof x === "object");
  for (const [k, v] of Object.entries(x)) {
    check(!reserved.test(k) && !k.includes("\0"));
    safe(v, depth + 1);
  }
}
function validate(k: string, v: any, valid: Validator) {
  check(
    k.length > 0 &&
      k.length <= 200 &&
      !(k in Object.prototype) &&
      !reserved.test(k) &&
      !k.includes("\0"),
  );
  safe(v);
  check(v === null || valid(k, v));
}
export function imported(raw: string, valid: Validator): Data {
  check(raw.length < 10_000_000);
  const x = JSON.parse(raw);
  // v1 is the portable format, independent of local revisions.
  check(x.app === "Lernapp" && x.version === 1 && plain(x.data));
  for (const [k, v] of Object.entries(x.data)) {
    check(v !== null);
    validate(k, v, valid);
  }
  return x.data;
}
export function loadJournal(raw: string, valid: Validator): Journal {
  const x = JSON.parse(raw);
  if (x.version === 1 && x.app === "Lernapp")
    return combine(blank(), imported(raw, valid));
  check(
    x.schema === 1 &&
      (x.epoch === null || typeof x.epoch === "string") &&
      plain(x.rows) &&
      Number.isSafeInteger(x.cursor) &&
      x.cursor >= 0,
  );
  for (const [k, r] of Object.entries<Item>(x.rows)) {
    check(Number.isSafeInteger(r.rev) && r.rev >= 0 && r.rev <= x.cursor);
    validate(k, r.value, valid);
    if (r.conflict) validate(k, r.conflict.value, valid);
  }
  return x;
}
export function write(j: Journal, k: string, v: any, cloud: boolean) {
  if (v === null && !cloud) {
    delete j.rows[k];
    return;
  }
  j.rows[k] = {
    ...j.rows[k],
    rev: j.rows[k]?.rev ?? 0,
    value: v,
    dirty: cloud,
  };
}
function normalize(v: any): any {
  if (Array.isArray(v)) return v.map(normalize);
  if (!plain(v)) return v;
  return Object.fromEntries(
    Object.keys(v)
      .sort()
      .map((k) => [k, normalize(v[k])]),
  );
}
function same(x: any, y: any) {
  return JSON.stringify(normalize(x)) === JSON.stringify(normalize(y));
}
export function combine(j: Journal, data: Data, cloud = true) {
  // Guest merge and backups never replace existing values.
  const next = { ...j, rows: { ...j.rows } };
  for (const [k, v] of Object.entries(data))
    if (next.rows[k]?.value == null) write(next, k, v, cloud);
  return next;
}
export function batch(j: Journal): Change[] {
  if (!j.epoch) return [];
  return Object.entries(j.rows)
    .filter(([, r]) => r.dirty && !r.conflict)
    .slice(0, 100)
    .map(([key, { value, rev }]) => ({ key, value, rev }));
}
export function reconcile(
  j: Journal,
  reply: any,
  sent: Change[],
  valid: Validator,
): Journal {
  check(
    typeof reply.epoch === "string" &&
      (!j.epoch || reply.epoch === j.epoch) &&
      Number.isSafeInteger(reply.cursor) &&
      reply.cursor >= j.cursor &&
      Array.isArray(reply.items),
  );
  const rows = { ...j.rows };
  for (const { key, value, rev } of reply.items) {
    validate(key, value, valid);
    check(Number.isSafeInteger(rev) && rev > 0 && rev <= reply.cursor);
    const local = rows[key];
    if (local && local.rev >= rev) continue;
    if (!local?.dirty || same(value, local.value)) {
      rows[key] = { value, rev };
      continue;
    }
    const outgoing = sent.find((x) => x.key === key);
    // An edit may have arrived while waiting for the server to acknowledge its predecessor.
    if (outgoing && same(outgoing.value, value)) rows[key] = { ...local, rev };
    else rows[key] = { ...local, rev, conflict: { value } };
  }
  return { schema: 1, epoch: reply.epoch, cursor: reply.cursor, rows };
}
