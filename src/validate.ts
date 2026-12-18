const str = (s: any) => typeof s === "string" && s.length <= 10000;
const num = (n: any) => Number.isSafeInteger(n) && n >= 0;
const arr = (v: any) => Array.isArray(v) && v.every(str);
const obj = (v: any) => v && typeof v === "object" && !Array.isArray(v);
export function validEntry(k: string, v: any): boolean {
  if (k === "load") return num(v) && v <= 100;
  if (k === "last" || k === "course" || k === "deck") return str(v);
  if (k.startsWith("seen:")) return num(v);
  if (!obj(v)) return false;
  if (k === "prefs")
    return (
      Object.keys(v).every((k) => ["name", "hidden", "still"].includes(k)) &&
      str(v.name) &&
      v.name.length <= 32 &&
      typeof v.hidden === "boolean" &&
      typeof v.still === "boolean"
    );
  if (k.startsWith("attempt:"))
    return (
      str(v.id) &&
      num(v.t) &&
      str(v.mode) &&
      typeof v.ok === "boolean" &&
      arr(v.a)
    );
  if (k.startsWith("card:")) return num(v.t) && typeof v.ok === "boolean";
  if (k === "graph")
    return (
      ["bpmn", "epk", "wkd"].includes(v.kind) &&
      Array.isArray(v.nodes) &&
      v.nodes.length <= 300 &&
      v.nodes.every(
        (n: any) =>
          n &&
          str(n.id) &&
          str(n.label) &&
          str(n.shape) &&
          !(n.shape in Object.prototype) &&
          (!n.lane || str(n.lane)) &&
          n.col == null &&
          n.row == null,
      ) &&
      Array.isArray(v.edges) &&
      v.edges.length <= 1000 &&
      v.edges.every(
        (e: any) =>
          arr(e) &&
          e.length >= 2 &&
          e
            .slice(0, 2)
            .every((id: string) => v.nodes.some((n: any) => n.id === id)),
      )
    );
  if (k === "session" || k.startsWith("result:"))
    return (
      str(v.uid) &&
      str(v.lesson) &&
      str(v.mode) &&
      typeof v.loop === "boolean" &&
      arr(v.ids) &&
      v.ids.length > 0 &&
      num(v.i) &&
      v.i < v.ids.length &&
      num(v.end) &&
      (v.minutes === undefined || (num(v.minutes) && v.minutes <= 240)) &&
      obj(v.answers) &&
      Object.values(v.answers).every(arr) &&
      (v.review === undefined ||
        (v.mode === "Klausur" &&
          obj(v.review) &&
          Object.values(v.review).every(arr))) &&
      (k === "session" ||
        (num(v.t) &&
          (v.points === undefined ||
            (Array.isArray(v.points) &&
              v.points.length === v.ids.length &&
              v.points.every(
                (p: any) =>
                  obj(p) &&
                  num(p.max) &&
                  p.max > 0 &&
                  p.max <= 10000 &&
                  num(p.earned) &&
                  p.earned <= p.max,
              ))) &&
          num(v.score) &&
          v.score <= v.ids.length &&
          Array.isArray(v.correct) &&
          v.correct.length === v.ids.length &&
          v.correct.every((s: any) => typeof s === "boolean")))
    );
  return false;
}
