import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  Focus,
  List,
  Maximize,
  Minimize,
  Minus,
  Network,
  Plus,
  Trash2,
} from "lucide-react";
import type { Graph } from "./types";
import { isGate, isRoute, isSide, isSmall, layout } from "./graphLayout";
import "./graph.css";

type Cell = ReturnType<typeof layout>["nodes"][number];
const titles: Record<Graph["kind"], string> = {
  epk: "ePK",
  bpmn: "BPMN",
  wkd: "Wertschöpfungskette",
};
const names: Record<string, string> = {
  event: "Ereignis",
  function: "Funktion",
  process: "Prozesswegweiser",
  info: "Informationsobjekt",
  org: "Organisationseinheit",
  xor: "XOR",
  and: "AND",
  or: "OR",
  based: "Ereignisbasiertes Gateway",
  start: "Startereignis",
  end: "Endereignis",
  task: "Aufgabe",
  intermediate: "Zwischenereignis",
  timer: "Zeitereignis",
  catch: "Nachricht empfangen",
  sub: "Unterprozess",
  data: "Datenobjekt",
  store: "Datenspeicher",
  note: "Anmerkung",
  it: "IT-System",
  actor: "Zusätzlicher Beteiligter",
  group: "Gruppierung",
  gateway: "Gateway",
  unknown: "Lücke",
};
const shapes = {
  epk: ["event", "function", "org", "info", "process", "xor", "and", "or"],
  bpmn: [
    "start",
    "task",
    "sub",
    "intermediate",
    "timer",
    "catch",
    "xor",
    "and",
    "or",
    "based",
    "end",
    "data",
    "store",
    "note",
    "it",
  ],
  wkd: ["process"],
};
function nodeTitle(n: Graph["nodes"][number], kind: Graph["kind"]) {
  return kind === "wkd" ? "Prozess" : (names[n.shape] ?? "Element");
}

function SymbolBody({ kind, n }: { kind: Graph["kind"]; n: Cell }) {
  const { hh: h, hw: w, shape } = n;
  const box = (
    <rect
      x={-w}
      y={-h}
      width={2 * w}
      height={2 * h}
      rx={["task", "sub", "function"].includes(shape) ? 14 : 1}
    />
  );
  const circle = <circle r={w} strokeWidth={shape === "end" ? 5 : 2} />;
  if (kind === "wkd")
    return <path d={`M-96 -${h} H78 L96 0 78 ${h} H-96 L-78 0Z`} />;
  if (isGate(n))
    return (
      <>
        {kind === "bpmn" ? <path d="M0 -30 L30 0 0 30 -30 0Z" /> : circle}
        <g fill="none" strokeWidth={3} strokeLinecap="round">
          {shape === "xor" && <path d="M-9 -9 L9 9 M9 -9 L-9 9" />}
          {shape === "and" &&
            (kind === "epk" ? (
              <path d="M-11 6 L0 -7 11 6" />
            ) : (
              <path d="M0 -12 V12 M-12 0 H12" />
            ))}
          {shape === "or" &&
            (kind === "epk" ? (
              <path d="M-11 -6 L0 7 11 -6" />
            ) : (
              <circle r={11} />
            ))}
          {shape === "based" && (
            <g strokeWidth={1.5}>
              <circle r="17" />
              <circle r="14" />
              <path d="M0 -10 L10 -3 6 8 -6 8 -10 -3 Z" />
            </g>
          )}
          {shape === "gateway" && (
            <text className="gd-text" y="5">
              ?
            </text>
          )}
        </g>
      </>
    );
  switch (shape) {
    case "event":
      return <path d={`M-96 0 L-77 -${h} H77 L96 0 77 ${h} H-77Z`} />;
    case "process":
      return (
        <>
          <path d={`M-77 -${h - 10} H79 L96 5 79 ${h} H-60Z`} />
          <rect x="-96" y={-h} width="175" height={h * 2 - 10} />
        </>
      );
    case "org":
      return (
        <>
          <ellipse ry={h} rx={w} />
          <path d={`M0 -${h}v8 M0 ${h}v-8`} />
        </>
      );
    case "start":
    case "end":
      return circle;
    case "timer":
    case "catch":
    case "intermediate":
      return (
        <>
          {circle}
          <circle r="20" strokeWidth="1.5" />
          {shape === "timer" && (
            <>
              <circle r="13" strokeDasharray="1 5.8" />
              <path d="M0 -9V0 L7 4" />
            </>
          )}
          {shape === "catch" && (
            <>
              <rect x="-12" y="-8" width="24" height="16" />
              <path d="M-12 -8 L0 1 12 -8" />
            </>
          )}
        </>
      );
    case "store":
      return (
        <>
          <path
            d={`M-96 -${h - 10}v${2 * h - 20}a96 10 0 0 0 192 0v-${2 * h - 20}`}
          />
          <ellipse cy={10 - h} ry={10} rx={w} />
        </>
      );
    case "sub":
      return (
        <>
          {box}
          <path d={`M-7 ${h}v-14h14v14 M-4 ${h - 7}h8m-4 -4v8`} />
        </>
      );
    case "note":
      return <path d={`M-77 -${h}h-19v${2 * h}h19`} fill="none" />;
    case "it":
      return (
        <>
          {box}
          <path d={`M0 ${h}v6m-20 1h40`} />
        </>
      );
    case "data":
      return <path d={`M80 -${h}H-96 V${h} H96 V${16 - h} L80 -${h}v16h16`} />;
    case "actor":
      return (
        <>
          <circle r="10" cy="-6" />
          <path d="M-20 18Q0 -7 20 18Z" />
        </>
      );
    case "group":
    case "unknown":
      return <g strokeDasharray="6 5">{box}</g>;
    default:
      return box;
  }
}

type Props = {
  graph: Graph;
  selected?: string[];
  onSelect?: (id: string) => void;
};
function View({
  graph,
  selected = [],
  onSelect,
  full,
  toggle,
}: { full: boolean; toggle: () => void } & Props) {
  const { width, height, nodes, edges, lanes, band } = useMemo(
    () => layout(graph),
    [graph],
  );
  const [zoom, setZoom] = useState(1);
  const [list, setList] = useState(false);
  const id = useId().replace(/:/g, "");
  const pane = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    x: number;
    y: number;
    l: number;
    t: number;
    moved: boolean;
  } | null>(null);
  const prev = useRef(zoom);
  useLayoutEffect(() => {
    const el = pane.current;
    if (!el) return;
    if (zoom !== prev.current) {
      const f = zoom / prev.current;
      el.scrollLeft =
        (el.scrollLeft + el.clientWidth / 2) * f - el.clientWidth / 2;
      el.scrollTop =
        (el.scrollTop + el.clientHeight / 2) * f - el.clientHeight / 2;
    } else if (!list) {
      const focus =
        nodes.find((n) => selected.includes(n.id)) ??
        nodes.find((n) => !isSide(n)) ??
        nodes[0];
      if (focus) el.scrollLeft = focus.x * zoom - el.clientWidth / 2;
    }
    prev.current = zoom;
  }, [zoom, list, full, graph.kind]);
  useLayoutEffect(() => {
    const el = pane.current;
    if (
      !el ||
      list ||
      selected.length !== 1 ||
      !graph.nodes.some((n) => n.parts)
    )
      return;
    const focus = nodes.find((n) => n.id === selected[0]);
    if (focus) {
      el.scrollLeft = focus.x * zoom - el.clientWidth / 2;
      el.scrollTop = focus.y * zoom - el.clientHeight / 2;
    }
  }, [selected[0], list, zoom]);
  const mark = (n: Cell) =>
    onSelect && n.id.length <= 3 && !/^[a-z]/.test(n.id);
  const descriptions = nodes.map((n) =>
    [n.id, nodeTitle(n, graph.kind), n.label, n.lane]
      .filter(Boolean)
      .join(" · "),
  );
  return (
    <>
      <div className="gd-bar">
        <strong>{titles[graph.kind]}</strong>
        <div>
          {!list && (
            <>
              <button
                type="button"
                aria-label="Verkleinern"
                disabled={zoom <= 0.2}
                onClick={() => setZoom(Math.max(0.2, zoom - 0.2))}
              >
                <Minus />
              </button>
              <button
                type="button"
                aria-label="Originalgröße"
                title="Originalgröße"
                onClick={() => setZoom(1)}
              >
                {Math.round(zoom * 100)} %
              </button>
              <button
                type="button"
                aria-label="Vergrößern"
                disabled={zoom >= 2}
                onClick={() => setZoom(Math.min(2, zoom + 0.2))}
              >
                <Plus />
              </button>
              <button
                type="button"
                aria-label="Breite einpassen"
                title="Breite einpassen"
                onClick={() =>
                  setZoom(
                    Math.min(1, (pane.current?.clientWidth || width) / width),
                  )
                }
              >
                <Focus />
              </button>
            </>
          )}
          <button
            type="button"
            title={list ? "Diagramm" : "Listenansicht"}
            aria-label={list ? "Diagramm" : "Listenansicht"}
            onClick={() => setList(!list)}
          >
            {list ? <Network /> : <List />}
          </button>
          <button
            type="button"
            title={full ? "Schließen" : "Vollbild"}
            aria-label={full ? "Schließen" : "Vollbild"}
            onClick={toggle}
          >
            {full ? <Minimize /> : <Maximize />}
          </button>
        </div>
      </div>
      {list ? (
        <ol className="gd-list">
          {nodes.map((n, i) => {
            const exits = graph.edges
              .filter(([a]) => a === n.id)
              .map(([, b, tag]) => b + (tag ? " (" + tag + ")" : ""))
              .join(" · ");
            const body = (
              <>
                {descriptions[i]}
                {exits && <small> → {exits}</small>}
              </>
            );
            return (
              <li key={n.id}>
                {onSelect ? (
                  <button
                    type="button"
                    aria-pressed={selected.includes(n.id)}
                    onClick={() => onSelect(n.id)}
                  >
                    {body}
                  </button>
                ) : (
                  body
                )}
              </li>
            );
          })}
        </ol>
      ) : (
        <>
          <div
            ref={pane}
            className="gd-pane"
            tabIndex={0}
            role="region"
            aria-label="Diagrammausschnitt, mit Pfeiltasten oder Ziehen verschieben"
            onPointerDown={(e) => {
              drag.current = null;
              if (e.pointerType === "mouse" && e.button === 0) {
                drag.current = {
                  x: e.clientX,
                  y: e.clientY,
                  l: e.currentTarget.scrollLeft,
                  t: e.currentTarget.scrollTop,
                  moved: false,
                };
              }
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d || e.buttons !== 1) return;
              if (
                !d.moved &&
                Math.hypot(e.clientX - d.x, e.clientY - d.y) > 5
              ) {
                d.moved = true;
                e.currentTarget.setPointerCapture(e.pointerId);
              }
              if (d.moved) {
                e.currentTarget.scrollLeft = d.l + d.x - e.clientX;
                e.currentTarget.scrollTop = d.t + d.y - e.clientY;
              }
            }}
            onPointerCancel={() => (drag.current = null)}
          >
            <svg
              className="gd-art"
              width={width * zoom}
              height={height * zoom}
              viewBox={`0 0 ${width} ${height}`}
              role="group"
              aria-label={titles[graph.kind]}
            >
              <defs>
                <marker
                  id={id + "arr"}
                  viewBox="0 0 10 10"
                  refX="10"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path fill="#abbacb" d="M0 0L10 5 0 10Z" />
                </marker>
                <marker
                  id={id + "open"}
                  viewBox="0 0 12 12"
                  refX="11"
                  refY="6"
                  markerWidth="7"
                  markerHeight="7"
                  orient="auto"
                >
                  <path fill="#151821" stroke="#abbacb" d="M1 1L11 6 1 11Z" />
                </marker>
                <marker
                  id={id + "tail"}
                  viewBox="0 0 12 12"
                  refX="1"
                  refY="6"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto"
                >
                  <circle cx="6" cy="6" r="5" stroke="#abbacb" fill="#151821" />
                </marker>
              </defs>
              {lanes.map(({ lane, x, w, lines }) => (
                <g key={lane}>
                  <rect
                    x={x}
                    y={1}
                    width={w}
                    height={height - 4}
                    fill="#191f2877"
                    stroke="#566074"
                  />
                  <rect
                    x={x}
                    y={1}
                    width={w}
                    height={band}
                    fill="#293141"
                    stroke="#566074"
                  />
                  {lines.map((l, i) => (
                    <text
                      key={i}
                      x={x + w / 2}
                      y={i * 18 + 25}
                      className="gd-text"
                    >
                      {l}
                    </text>
                  ))}
                </g>
              ))}
              {edges.map(({ key, d, dotted, plain, tag }) => (
                <path
                  key={key}
                  fill="none"
                  d={d}
                  stroke="#abbacb"
                  strokeWidth={1.9}
                  strokeLinejoin="round"
                  strokeDasharray={dotted ? (plain ? "2 4" : "7 5") : undefined}
                  markerEnd={
                    plain
                      ? undefined
                      : "url(#" +
                        id +
                        (tag === "message" ? "open" : "arr") +
                        ")"
                  }
                  markerStart={
                    tag === "message" ? "url(#" + id + "tail)" : undefined
                  }
                />
              ))}
              {edges.map(
                ({ key, cx, cy, caption }) =>
                  caption && (
                    <text
                      className="gd-text gd-caption"
                      key={key}
                      x={cx}
                      y={cy + 5}
                    >
                      {caption}
                    </text>
                  ),
              )}
              {nodes.map((n, i) => {
                const { x, y, id: key, lines, hh, hw, extra } = n;
                const isOn = selected.includes(key);
                const span = Math.max(
                  hw,
                  ...lines.map((s) => Math.min(96, s.length * 4.6)),
                );
                const margin = isSmall(n) ? 11 : 8;
                return (
                  <g
                    key={key}
                    className="gd-node"
                    transform={`translate(${x},${y})`}
                    role={onSelect ? "button" : "img"}
                    aria-label={descriptions[i]}
                    aria-pressed={onSelect ? isOn : undefined}
                    tabIndex={onSelect ? 0 : undefined}
                    onClick={(e) => {
                      if (!drag.current?.moved || e.detail === 0)
                        onSelect?.(key);
                    }}
                    onKeyDown={(e) => {
                      if (onSelect && (e.key === " " || e.key === "Enter")) {
                        e.preventDefault();
                        e.stopPropagation();
                        onSelect(key);
                      }
                    }}
                  >
                    <rect
                      className="gd-hit"
                      x={-span - margin}
                      y={-hh - margin}
                      width={span * 2 + 2 * margin}
                      height={hh * 2 + extra + 2 * margin}
                      rx="13"
                    />
                    <g
                      className={
                        "gd-shape gd-" + (isGate(n) ? "gate" : n.shape)
                      }
                    >
                      <SymbolBody n={n} kind={graph.kind} />
                    </g>
                    {lines.map((l, j) => (
                      <text
                        className={
                          "gd-text" + (isSmall(n) ? " gd-caption" : "")
                        }
                        key={j}
                        x={
                          n.shape === "process" && graph.kind === "epk" ? -8 : 0
                        }
                        y={
                          isSmall(n)
                            ? hh + 21 + j * 18
                            : (j - (lines.length - 1) / 2) * 18 +
                              5 +
                              (n.shape === "sub" ||
                              (n.shape === "process" && graph.kind === "epk")
                                ? -5
                                : 0)
                        }
                      >
                        {l}
                      </text>
                    ))}
                    {mark(n) && (
                      <g transform={`translate(${-hw + 6},${-hh - 3})`}>
                        <rect
                          x="-16"
                          y="-11"
                          width="32"
                          height="22"
                          rx="8"
                          fill={isOn ? "#86efba" : "#c6b4ff"}
                        />
                        <text className="gd-id" y="4">
                          {key}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
          {width * zoom > 330 && (
            <small className="gd-tip">
              Ausschnitt verschieben oder{" "}
              <button type="button" onClick={() => setList(true)}>
                als Liste lesen
              </button>
            </small>
          )}
        </>
      )}
    </>
  );
}

export function Diagram(props: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <div className="gd">
      <View
        {...props}
        full={false}
        toggle={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
      />
      <dialog
        ref={dialog}
        aria-label="Großansicht des Diagramms"
        onClose={() => setOpen(false)}
      >
        {open && (
          <View {...props} full toggle={() => dialog.current?.close()} />
        )}
      </dialog>
    </div>
  );
}

const empty: Graph = { kind: "epk", nodes: [], edges: [] };
function hints(g: Graph) {
  const result = new Set<string>();
  const core = g.nodes.filter((n) => !isSide(n));
  const flow = g.edges.filter(
    ([a, b, k]) =>
      k !== "association" &&
      k !== "message" &&
      [a, b].every((id) => core.some((n) => n.id === id)),
  );
  if (
    g.kind === "bpmn" &&
    (!core.some((n) => n.shape === "start") ||
      !core.some((n) => n.shape === "end"))
  )
    result.add(
      "Ergänze für das Unterrichtsmodell ein Start- und mindestens ein Endereignis.",
    );
  for (const n of g.nodes) {
    const label = n.label || names[n.shape];
    if (!g.edges.some(([a, b]) => a === n.id || b === n.id))
      result.add("Ohne Verbindung bleibt „" + label + "“ isoliert.");
    if (isSide(n)) continue;
    const ins = flow.filter(([, b]) => b === n.id);
    const outs = flow.filter(([a]) => a === n.id);
    if (g.kind === "epk") {
      if ((!ins.length || !outs.length) && n.shape !== "event")
        result.add("Beginne und beende die Kette mit einem Ereignis.");
      if ((ins.length > 1 || outs.length > 1) && !isGate(n))
        result.add(
          "Setze einen Konnektor bei der Verzweigung oder Zusammenführung an „" +
            label +
            "“.",
        );
      for (const [, b] of outs) {
        const next = core.find((k) => k.id === b)!;
        if (next.shape === n.shape && !isGate(n))
          result.add(
            "Funktionen und Ereignisse wechseln sich ab. Prüfe „" +
              label +
              "“.",
          );
        if (
          n.shape === "event" &&
          ["xor", "or"].includes(next.shape) &&
          flow.filter(([a]) => a === next.id).length > 1
        )
          result.add(
            "Ein Ereignis trifft keine Entscheidung. Prüfe den Split nach „" +
              label +
              "“.",
          );
      }
    }
    if (isGate(n) && ins.length <= 1 && outs.length <= 1)
      result.add(
        "Für eine Verzweigung oder Zusammenführung braucht „" +
          label +
          "“ mehrere Ausgänge oder Eingänge.",
      );
    if (
      g.kind === "bpmn" &&
      ((n.shape === "start" && ins.length) ||
        (n.shape === "end" && outs.length))
    )
      result.add(
        "Prüfe die Richtung der Sequenzflüsse am Start- oder Endereignis.",
      );
  }
  return [...result];
}
export function Editor({
  value: g = empty,
  onChange,
}: {
  value?: Graph;
  onChange: (graph: Graph) => void;
}) {
  const [id, pick] = useState("");
  const [shape, setShape] = useState("");
  const [label, setLabel] = useState("");
  const [lane, setLane] = useState("");
  const [to, setTo] = useState("");
  const [edge, setEdge] = useState("");
  const [link, setLink] = useState(true);
  const node = g.nodes.find((n) => n.id === id);
  const dest = g.nodes.find((n) => n.id === to);
  const symbols = shapes[g.kind];
  const next = symbols.includes(shape) ? shape : symbols[0];
  const title = (n: Graph["nodes"][number]) =>
    n.id + " · " + (n.label || nodeTitle(n, g.kind));
  const option = (n: Graph["nodes"][number]) => (
    <option key={n.id} value={n.id}>
      {title(n)}
    </option>
  );
  const select = (key: string) => {
    const n = g.nodes.find((n) => n.id === key);
    pick(key);
    setShape(n?.shape ?? "");
    setLabel(n?.label ?? "");
    setLane(n?.lane ?? "");
    setTo("");
    setEdge("");
  };
  const save = (create: boolean) => {
    let key = id;
    if (create) {
      let i = 1;
      while (g.nodes.some((n) => n.id === "N" + i)) i++;
      key = "N" + i;
    }
    const nextNode = {
      id: key,
      shape: next,
      label: label.trim(),
      lane: g.kind === "bpmn" ? lane.trim() : undefined,
    };
    const edges = g.edges.slice();
    if (create && node && link) edges.push([node.id, key]);
    onChange({
      ...g,
      nodes: create
        ? [...g.nodes, nextNode]
        : g.nodes.map((n) => (n.id === key ? nextNode : n)),
      edges,
    });
    pick(key);
    setShape(next);
    setTo("");
  };
  const comments = hints(g);
  const allowed = g.nodes.filter(
    (n) => n.id !== id && !g.edges.some(([a, b]) => a === id && b === n.id),
  );
  return (
    <section className="gd-studio" aria-label="Prozessmodell erstellen">
      <label>
        Notation
        <select
          value={g.kind}
          onChange={(e) => {
            if (
              !g.nodes.length ||
              confirm(
                "Beim Wechsel der Notation wird deine aktuelle Skizze gelöscht. Wirklich wechseln?",
              )
            ) {
              select("");
              onChange({ ...empty, kind: e.target.value as Graph["kind"] });
            }
          }}
        >
          {Object.keys(shapes).map((k) => (
            <option key={k} value={k}>
              {titles[k as Graph["kind"]]}
            </option>
          ))}
        </select>
      </label>
      {g.nodes.length > 0 ? (
        <Diagram graph={g} selected={node ? [id] : []} onSelect={select} />
      ) : (
        <p>
          Füge das erste Element hinzu. Wähle später im Diagramm den
          Ausgangspunkt aus, um dort weiterzuzeichnen.
        </p>
      )}
      <div className="gd-inspector">
        <fieldset>
          <legend>{node ? "Element " + id : "Neues Element"}</legend>
          {g.nodes.length > 0 && (
            <label>
              Auswahl
              <select
                value={node ? id : ""}
                onChange={(e) => select(e.target.value)}
              >
                <option value="">Ohne Auswahl</option>
                {g.nodes.map(option)}
              </select>
            </label>
          )}
          <label>
            Symbol
            <select value={next} onChange={(e) => setShape(e.target.value)}>
              {symbols.map((s) => (
                <option key={s} value={s}>
                  {g.kind === "wkd" ? "Prozess" : names[s]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Beschriftung
            <input
              maxLength={70}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder={
                g.kind === "epk"
                  ? "z. B. Auftrag erhalten"
                  : "z. B. Auftrag prüfen"
              }
            />
          </label>
          {g.kind === "bpmn" && (
            <label>
              Lane (optional)
              <input
                maxLength={32}
                placeholder="z. B. Vertrieb"
                value={lane}
                onChange={(e) => setLane(e.target.value)}
              />
            </label>
          )}
          {node && (
            <label>
              Beim Hinzufügen
              <select
                value={link ? "yes" : "no"}
                onChange={(e) => setLink(e.target.value === "yes")}
              >
                <option value="yes">Mit {node.id} verbinden</option>
                <option value="no">Einzeln zeichnen</option>
              </select>
            </label>
          )}
          <div className="gd-edit-actions">
            <button
              type="button"
              className="primary"
              disabled={g.nodes.length >= 60}
              onClick={() => save(true)}
            >
              <Plus />
              Hinzufügen
            </button>
            {node && (
              <>
                <button type="button" onClick={() => save(false)}>
                  Ändern
                </button>
                <button
                  type="button"
                  className="gd-remove"
                  onClick={() => {
                    if (
                      confirm(
                        "Element " + id + " und seine Verbindungen löschen?",
                      )
                    ) {
                      select("");
                      onChange({
                        ...g,
                        nodes: g.nodes.filter((n) => n.id !== id),
                        edges: g.edges.filter(([a, b]) => a !== id && b !== id),
                      });
                    }
                  }}
                >
                  <Trash2 />
                  Entfernen
                </button>
              </>
            )}
          </div>
          {g.nodes.length >= 60 && (
            <p>Die Skizze enthält bereits 60 Elemente.</p>
          )}
        </fieldset>
        {node && g.nodes.length > 1 && (
          <fieldset>
            <legend>Verbindung ab {id}</legend>
            <label>
              Zum Element
              <select value={to} onChange={(e) => setTo(e.target.value)}>
                <option value="">Ziel wählen</option>
                {allowed.map(option)}
              </select>
            </label>
            <label>
              Bedingung (optional)
              <input
                value={edge}
                maxLength={16}
                onChange={(e) => setEdge(e.target.value)}
                placeholder="z. B. ja"
              />
            </label>
            <button
              type="button"
              disabled={
                !dest || !allowed.includes(dest) || isRoute(edge.trim())
              }
              onClick={() => {
                onChange({
                  ...g,
                  edges: [
                    ...g.edges,
                    edge.trim() ? [id, to, edge.trim()] : [id, to],
                  ],
                });
                setTo("");
                setEdge("");
              }}
            >
              <ArrowDown />
              Verbinden
            </button>
          </fieldset>
        )}
      </div>
      {g.edges.length > 0 && (
        <details>
          <summary>Verbindungen ({g.edges.length})</summary>
          <ul>
            {g.edges.map(([a, b, tag], i) => (
              <li key={i}>
                <span>
                  {a} → {b}
                  {tag && " · " + tag}
                </span>
                <button
                  type="button"
                  aria-label={
                    "Verbindung von " + a + " nach " + b + " entfernen"
                  }
                  onClick={() =>
                    onChange({ ...g, edges: g.edges.filter((_, k) => k !== i) })
                  }
                >
                  <Trash2 />
                  Trennen
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
      {g.nodes.length > 0 && (
        <details>
          <summary>Hinweise zur Skizze ({comments.length})</summary>
          <p>
            Die Skizze prüft einzelne Grundregeln. Vergleiche Verzweigungen und
            Bedingungen zusätzlich mit dem Lernstoff.
          </p>
          <ul>
            {comments.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
