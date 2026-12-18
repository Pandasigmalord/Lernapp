import type { Graph } from "./types";

type Node = Graph["nodes"][number];
export const isSide = (n: Node) =>
  ["org", "info", "store", "data", "it", "note", "actor", "group"].includes(
    n.shape,
  );
export const isGate = (n: Node) =>
  ["gateway", "and", "or", "xor", "based"].includes(n.shape);
export const isSmall = (n: Node) =>
  isGate(n) ||
  ["timer", "start", "end", "catch", "intermediate"].includes(n.shape);
export const isRoute = (s?: string) =>
  ["message", "association", "solid", "dashed", "reverse"].includes(s ?? "");
const pitch = 242;
const pad = 30;

// Conservative glyph widths for German sans-serif labels, including long compounds.
function wrap(str: string, limit: number) {
  const result: string[] = [];
  let line = "";
  const width = (word: string) =>
    Array.from(word).reduce(
      (n, c) =>
        n +
        (/[.,:; !iljrft()]/.test(c)
          ? 4.9
          : /[MW@%]/.test(c)
            ? 14
            : /[A-ZÄÖÜmw]/.test(c)
              ? 10.5
              : 8.3),
      0,
    );
  for (let word of str.trim().split(/\s+/)) {
    const combined = line ? line + " " + word : word;
    if (width(combined) <= limit) {
      line = combined;
      continue;
    }
    if (line) result.push(line);
    while (width(word) > limit) {
      let i = 1;
      while (i < word.length && width(word.slice(0, i + 1) + "-") < limit) i++;
      result.push(word.slice(0, i) + "-");
      word = word.slice(i);
    }
    line = word;
  }
  if (line) result.push(line);
  return result;
}

function autoGrid(g: Graph) {
  const core = g.nodes.filter((n) => !isSide(n));
  const parent = new Map<string, string[]>();
  for (const [a, b] of g.edges) {
    if (core.some((n) => n.id === a) && core.some((n) => n.id === b))
      parent.set(b, [...(parent.get(b) ?? []), a]);
  }
  const rows = new Map<string, number>();
  const visiting = new Set<string>();
  const depth = (id: string): number => {
    if (rows.has(id)) return rows.get(id)!;
    visiting.add(id);
    const d = Math.max(
      0,
      ...(parent.get(id) ?? [])
        .filter((p) => !visiting.has(p))
        .map((p) => depth(p) + 1),
    );
    visiting.delete(id);
    rows.set(id, d);
    return d;
  };
  core.forEach((n) => depth(n.id));
  const sides = new Map<string, string[]>();
  let last = Math.max(-1, ...rows.values());
  for (const n of g.nodes.filter(isSide)) {
    const anchor = g.edges
      .map(([a, b]) => (a === n.id ? b : b === n.id ? a : ""))
      .find((id) => rows.has(id) && core.some((c) => c.id === id));
    if (anchor) {
      sides.set(anchor, [...(sides.get(anchor) ?? []), n.id]);
      rows.set(n.id, rows.get(anchor)!);
    } else rows.set(n.id, ++last);
  }
  const lanes = [...new Set(g.nodes.map((n) => n.lane ?? ""))];
  const cols = new Map<string, number>();
  let start = 0;
  for (const lane of lanes) {
    const sections = [...new Set(rows.values())].map((row) => {
      const ids = g.nodes
        .filter((n) => (n.lane ?? "") === lane && rows.get(n.id) === row)
        .map((n) => n.id);
      const grouped = new Set(ids.flatMap((i) => sides.get(i) ?? []));
      return ids
        .filter((id) => !grouped.has(id))
        .flatMap((id) => {
          const others = (sides.get(id) ?? []).filter((k) => ids.includes(k));
          const left = others.filter(
            (k) =>
              g.edges.some(([a, b]) => a === k && b === id) &&
              g.nodes.find((n) => n.id === k)?.shape !== "org",
          );
          return [...left, id, ...others.filter((k) => !left.includes(k))];
        });
    });
    const slots = Math.max(1, ...sections.map((s) => s.length));
    for (const section of sections)
      section.forEach((id, index) =>
        cols.set(id, start + (slots - section.length) / 2 + index),
      );
    start += slots;
  }
  return g.nodes.map((n) => ({
    ...n,
    row: rows.get(n.id)!,
    col: cols.get(n.id)!,
  }));
}

export function layout(g: Graph) {
  const grid = g.nodes.every((n) => n.row != null && n.col != null)
    ? g.nodes.map((n) => ({ ...n, row: n.row!, col: n.col! }))
    : autoGrid(g);
  const start = Math.min(...grid.map((n) => n.col), 0);
  const slots = 1 + Math.max(0, ...grid.map((n) => n.col - start));
  const width = slots * pitch + 2 * pad;
  const nodes = grid.map((n) => {
    const small = isSmall(n);
    const label =
      small && n.label.trim().toLowerCase() === n.shape && isGate(n)
        ? ""
        : n.label;
    const lines = wrap(label, n.shape === "org" ? 132 : small ? 190 : 146);
    const hw = small ? (isGate(n) && g.kind === "bpmn" ? 30 : 24) : 96;
    const hh = small
      ? hw
      : Math.max(
          28,
          lines.length * 9 +
            (n.shape === "org"
              ? 22
              : n.shape === "sub" || n.shape === "store"
                ? 20
                : 13),
        );
    const extra = small && lines.length ? lines.length * 18 + 9 : 0;
    return {
      ...n,
      hw,
      hh,
      extra,
      lines,
      x: pad + (n.col - start + 0.5) * pitch,
      y: 0,
    };
  });
  const lanes = [
    ...new Set(nodes.map((n) => n.lane).filter((l): l is string => !!l)),
  ].map((lane) => {
    const xs = nodes.filter((n) => n.lane === lane).map((n) => n.x);
    return {
      lane,
      x: Math.min(...xs) - pitch / 2,
      w: Math.max(...xs) - Math.min(...xs) + pitch,
      lines: wrap(lane, pitch - 22),
    };
  });
  const band = lanes.length
    ? Math.max(...lanes.map((l) => l.lines.length)) * 18 + 22
    : 0;
  const rows = [...new Set(nodes.map((n) => n.row))].sort((a, b) => a - b);
  const rails = new Map<number, number>();
  let y = band + 24;
  for (const r of rows) {
    const members = nodes.filter((n) => n.row === r);
    y += Math.max(...members.map((n) => n.hh));
    members.forEach((n) => (n.y = y));
    const caption = g.edges.some(
      ([a, , s]) => s && !isRoute(s) && members.some((n) => n.id === a),
    );
    const space = caption ? 78 : 54;
    y += Math.max(...members.map((n) => n.hh + n.extra));
    rails.set(r, y + space / 2);
    y += space;
  }
  const height = y - 24;
  const edges = g.edges.flatMap(([a, b, tag], i) => {
    const source = nodes.find((n) => n.id === a),
      target = nodes.find((n) => n.id === b);
    if (!source || !target) return [];
    const [s, t] = tag === "reverse" ? [target, source] : [source, target];
    const side = s.shape === "org" || t.shape === "org";
    const plain = tag === "association" || (!tag && side);
    const dotted =
      tag === "dashed" ||
      tag === "message" ||
      (g.kind === "bpmn" && plain) ||
      (!tag && !side && (isSide(s) || isSide(t)));
    const key = i + "-" + a + "-" + b;
    const caption = isRoute(tag) ? "" : tag;
    const dir = s.x < t.x ? 1 : -1;
    let d: string, cx: number, cy: number;
    if (s.row === t.row) {
      const x1 = s.x + dir * s.hw,
        x2 = t.x - dir * t.hw;
      const rail = rails.get(s.row)!;
      const avoid = nodes.some(
        (n) =>
          n.row === s.row &&
          Math.min(s.x, t.x) < n.x &&
          n.x < Math.max(s.x, t.x),
      );
      d = avoid
        ? `M${x1} ${s.y} h${dir * 12} V${rail} H${x2 - dir * 12} V${t.y} H${x2}`
        : `M${x1} ${s.y} H${x2}`;
      cx = (x1 + x2) / 2;
      cy = avoid ? rail : s.y - 15;
    } else {
      const fwd = s.row < t.row;
      const top = fwd ? s : t,
        bottom = fwd ? t : s;
      const from = top.y + top.hh,
        to = bottom.y - bottom.hh;
      const upper = rails.get(top.row)!,
        lower = rails.get(rows[rows.indexOf(bottom.row) - 1])!;
      const blocked = nodes.some(
        (n) =>
          n.row > top.row && n.row < bottom.row && Math.abs(n.x - top.x) < 112,
      );
      if (!blocked) {
        d = `M${s.x} ${fwd ? from : to} V${lower} H${t.x} V${fwd ? to : from}`;
      } else {
        // A long dependency must travel in a gutter, never through an activity.
        const through = nodes.filter(
          (n) => n.row > top.row && n.row < bottom.row,
        );
        const rail =
          [
            ...new Set(
              through.flatMap((n) => [n.x - pitch / 2, n.x + pitch / 2]),
            ),
          ]
            .filter((x) => through.every((n) => Math.abs(n.x - x) > 100))
            .sort((x, y) => Math.abs(x - top.x) - Math.abs(y - top.x))[0] ?? 10;
        d = `M${s.x} ${fwd ? from : to} V${fwd ? upper : lower} H${rail} V${fwd ? lower : upper} H${t.x} V${fwd ? to : from}`;
      }
      cx = s.x === t.x ? s.x : t.x;
      cy = fwd ? lower : upper;
    }
    return [{ d, cx, cy, caption, plain, dotted, key, tag }];
  });
  return { width, height, nodes, edges, lanes, band };
}
