import { useId, useRef, useState, type DragEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  GripVertical,
  Plus,
  X,
} from "lucide-react";
import type { Q, Graph } from "./types";
import { rich } from "./rich";
import { Diagram } from "./Graph";
import { fits, free, insertAt, many, shuffle } from "./grade";
import "./question.css";

export { answered, grade } from "./grade";

type Props = {
  q: Q;
  value: string[];
  onChange: (value: string[]) => void;
  locked?: boolean;
  feedback?: boolean;
};

function Mark({ yes }: { yes: boolean }) {
  return (
    <span
      className={yes ? "ex-good" : "ex-wrong"}
      role="img"
      aria-label={yes ? "Richtig" : "Falsch"}
    >
      {yes ? <Check aria-hidden size={19} /> : <X aria-hidden size={19} />}
    </span>
  );
}

function Choices({
  q,
  value,
  onChange,
  locked,
  feedback,
  items,
}: { items: string[] } & Props) {
  const multiple = many(q);
  return (
    <>
      {multiple && (
        <div className="ex-caption" role="status">
          {q.type === "errors"
            ? "Markiere die Fehler im Diagramm oder in der Liste."
            : "Mehrere Antworten möglich."}{" "}
          {value.length} ausgewählt
        </div>
      )}
      <div className="ex-stack">
        {items.map((item, i) => {
          const selected = value.includes(item);
          const right = feedback && q.answer.includes(item);
          const wrong = feedback && selected && !right;
          const node =
            q.type === "errors"
              ? q.graph?.nodes.find((n) => n.id === item)
              : undefined;
          const title = node?.label || node?.shape.toUpperCase() || item;
          return (
            <button
              key={item}
              type="button"
              className="ex-choice"
              aria-pressed={selected}
              disabled={locked}
              data-state={right ? "right" : wrong ? "wrong" : undefined}
              onClick={() =>
                onChange(
                  !multiple
                    ? [item]
                    : selected
                      ? value.filter((v) => v !== item)
                      : [...value, item],
                )
              }
            >
              <span className="ex-index" aria-hidden={q.type !== "errors"}>
                {q.type === "errors" ? item : String.fromCharCode(i + 65)}
              </span>
              <span>
                {title}
                {feedback && selected && (
                  <span className="ex-caption" style={{ display: "block" }}>
                    Deine Auswahl
                  </span>
                )}
              </span>
              {right || wrong ? (
                <Mark yes={!!right} />
              ) : (
                <span
                  aria-hidden
                  className={"ex-marker" + (multiple ? "" : " ex-radio")}
                >
                  {selected && <Check size={15} />}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}

const dragType = "application/x-lernapp-index";
function Sequence({
  q,
  value,
  onChange,
  locked,
  feedback,
  items,
}: Props & { items: string[] }) {
  const [target, setTarget] = useState(-1);
  function drop(e: DragEvent, index: number) {
    e.preventDefault();
    setTarget(-1);
    if (locked) return;
    const key = e.dataTransfer.getData(dragType);
    if (key && items[Number(key)])
      onChange(insertAt(value, items[Number(key)], index));
  }
  function draggable(item: string) {
    return {
      draggable: !locked,
      onDragStart: (e: DragEvent) => {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData(dragType, String(items.indexOf(item)));
      },
      onDragEnd: () => setTarget(-1),
    };
  }
  function zone(index: number) {
    return {
      onDragOver: (e: DragEvent) => {
        if (!locked && e.dataTransfer.types.includes(dragType)) {
          e.preventDefault();
          setTarget(index);
        }
      },
      onDrop: (e: DragEvent) => drop(e, index),
      "data-drop": target === index,
    };
  }
  return (
    <>
      {!locked && (
        <div className="ex-caption">
          Tippe die Schritte der Reihe nach an. Ändere die Reihenfolge mit den
          Pfeilen oder durch Ziehen.
        </div>
      )}
      <div className="ex-stack" role="list" aria-label="Deine Reihenfolge">
        {value.map((item, i) => (
          <div
            key={item}
            role="listitem"
            className="ex-step"
            {...zone(i)}
            {...draggable(item)}
          >
            <span className="ex-index">{i + 1}</span>
            <span>{item}</span>
            {!locked ? (
              <div className="ex-actions">
                <button
                  type="button"
                  aria-label={item + " nach oben"}
                  disabled={!i}
                  onClick={() => onChange(insertAt(value, item, i - 1))}
                >
                  <ArrowUp size={18} />
                </button>
                <button
                  type="button"
                  aria-label={item + " nach unten"}
                  disabled={i === value.length - 1}
                  onClick={() => onChange(insertAt(value, item, i + 1))}
                >
                  <ArrowDown size={18} />
                </button>
                <button
                  type="button"
                  aria-label={item + " zurücklegen"}
                  onClick={() => onChange(value.filter((v) => v !== item))}
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              feedback && <Mark yes={fits(q, i, item)} />
            )}
          </div>
        ))}
      </div>
      {!locked && value.length < items.length && (
        <>
          <div className="ex-next" role="status" {...zone(value.length)}>
            Schritt {value.length + 1} von {items.length} ergänzen
          </div>
          <div className="ex-stack">
            {items
              .filter((item) => !value.includes(item))
              .map((item) => (
                <button
                  type="button"
                  className="ex-available"
                  key={item}
                  {...draggable(item)}
                  onClick={() => onChange([...value, item])}
                >
                  <GripVertical size={17} aria-hidden />
                  <span>{item}</span>
                  <Plus size={18} aria-hidden />
                </button>
              ))}
          </div>
        </>
      )}
      {feedback && (
        <div>
          <strong>Richtige Reihenfolge</strong>
          <ol>
            {q.answer.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </div>
      )}
    </>
  );
}

function code(row: string) {
  return row.split(/\s*·\s*/)[0].trim();
}

// Only substitute nodes explicitly linked to a blank by the content author.
function filledGraph(graph: Graph, rows: string[], value: string[]): Graph {
  return {
    ...graph,
    edges: graph.edges.map(([a, b, tag]) => {
      const index = rows.findIndex((r) => code(r) === tag);
      return index >= 0 && value[index]
        ? [a, b, value[index]]
        : tag
          ? [a, b, tag]
          : [a, b];
    }),
    nodes: graph.nodes.map((node) => {
      const row = rows.findIndex((r) => code(r) === node.id);
      const word = value[row];
      if (!word || (node.shape !== "unknown" && node.label !== node.id))
        return node;
      const gateway = /^(AND|XOR|OR)$/i.test(word);
      return {
        ...node,
        label: gateway ? node.id : node.id + " · " + word,
        shape: gateway
          ? word.toLowerCase()
          : word === "Startereignis"
            ? "start"
            : word === "Endereignis"
              ? "end"
              : word === "Zeit-Zwischenereignis"
                ? "timer"
                : word === "Einfaches Zwischenereignis"
                  ? "intermediate"
                  : node.shape,
      };
    }),
  };
}

function Exercise(props: Props) {
  const { q, value, onChange, feedback } = props;
  const locked = !!props.locked || !!feedback;
  const rows = q.rows ?? [];
  const graph = q.graph;
  const [open, setOpen] = useState(-1);
  const controls = useRef<Array<HTMLButtonElement | null>>([]);
  const prefix = useId();
  const [items] = useState(() => {
    if (q.type === "errors")
      return q.options ?? graph?.nodes.map((n) => n.id) ?? [];
    if (q.type === "boolean") return q.options ?? ["Richtig", "Falsch"];
    return shuffle(q.options ?? (q.type === "sort" ? q.answer : []));
  });
  const common = { ...props, items, locked };
  const choice = ["single", "boolean", "multi", "errors", "symbol"].includes(
    q.type,
  );
  function selectNode(nodeId: string) {
    if (q.type === "errors" && items.includes(nodeId)) {
      onChange(
        value.includes(nodeId)
          ? value.filter((id) => id !== nodeId)
          : [...value, nodeId],
      );
    } else if (q.type === "diagram") {
      const i = rows.findIndex((row) => code(row) === nodeId);
      if (i < 0) return;
      setOpen(i);
      controls.current[i]?.focus({ preventScroll: true });
      controls.current[i]?.scrollIntoView({ block: "center" });
    }
  }
  function setEntry(index: number, entry: string) {
    onChange(rows.map((_, i) => (index === i ? entry : value[i] || "")));
    setOpen(-1);
    controls.current[index]?.focus({ preventScroll: true });
  }
  return (
    <section className="ex" aria-labelledby={prefix}>
      {q.transfer && (
        <small className="transfer">Transfer · Wissen anwenden</small>
      )}
      {q.context && <p className="context">{rich(q.context)}</p>}
      <h3 id={prefix}>{rich(q.prompt)}</h3>
      {graph && (
        <Diagram
          graph={q.type === "diagram" ? filledGraph(graph, rows, value) : graph}
          onSelect={
            !locked && (q.type === "errors" || q.type === "diagram")
              ? selectNode
              : undefined
          }
          selected={
            q.type === "errors"
              ? value
              : !locked && open >= 0
                ? [code(rows[open])]
                : []
          }
        />
      )}
      {choice ? (
        <Choices {...common} />
      ) : free(q) ? (
        <textarea
          aria-label="Deine Antwort"
          placeholder="Formuliere deine Lösung in eigenen Worten …"
          rows={6}
          value={value[0] || ""}
          readOnly={locked}
          maxLength={8000}
          onChange={(e) => onChange([e.target.value])}
        />
      ) : q.type === "sort" ? (
        <Sequence {...common} />
      ) : (
        <div className="ex-stack">
          {!locked &&
            ["table", "match", "connect"].includes(q.type) &&
            items.length <= 6 &&
            items.every((x) => x.length < 50) && (
              <div className="dragpool">
                <div className="ex-caption">
                  Ziehe die Begriffe auf die passenden Zeilen oder tippe auf
                  „Auswählen“.
                </div>
                {items.map((item, k) => (
                  <span
                    draggable
                    key={item}
                    onDragStart={(e) => {
                      e.dataTransfer.setData(dragType, String(k));
                      e.dataTransfer.effectAllowed = "copy";
                    }}
                  >
                    {rich(item)}
                  </span>
                ))}
              </div>
            )}
          {rows.map((row, i) => {
            const current = value[i] || "";
            const right = feedback && fits(q, i, current);
            const show = !locked && open === i;
            const id = prefix + "-" + i;
            const corrected = q.answer[i]?.split("|").join(" oder ");
            return (
              <div
                key={i}
                className="ex-row"
                onDragOver={(e) => {
                  if (!locked && e.dataTransfer.types.includes(dragType)) {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "copy";
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const n = e.dataTransfer.getData(dragType);
                  if (!locked && n && items[+n]) setEntry(i, items[+n]);
                }}
                data-state={feedback ? (right ? "right" : "wrong") : undefined}
              >
                <div className="ex-label" id={id}>
                  {rich(row)}
                  {feedback && <Mark yes={!!right} />}
                </div>
                {q.type === "gap" ? (
                  <input
                    aria-labelledby={id}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    readOnly={locked}
                    value={current}
                    placeholder="Antwort eintragen"
                    maxLength={500}
                    onChange={(e) => setEntry(i, e.target.value)}
                  />
                ) : (
                  <div
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setOpen(-1);
                        controls.current[i]?.focus();
                      }
                    }}
                  >
                    <button
                      type="button"
                      className="ex-select"
                      ref={(el) => {
                        controls.current[i] = el;
                      }}
                      aria-expanded={show}
                      aria-labelledby={id + " " + id + "-value"}
                      onClick={() => setOpen(show ? -1 : i)}
                      disabled={locked}
                    >
                      <span id={id + "-value"}>
                        {current
                          ? rich(current)
                          : locked
                            ? "Unbeantwortet"
                            : "Auswählen"}
                      </span>
                      {!locked && <ChevronDown aria-hidden size={18} />}
                    </button>
                    {show && (
                      <div
                        className="ex-menu"
                        role="group"
                        aria-labelledby={id}
                      >
                        {items.map((item) => (
                          <button
                            type="button"
                            key={item}
                            aria-pressed={current === item}
                            onClick={() => setEntry(i, item)}
                          >
                            {rich(item)}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {feedback && !right && (
                  <div className="ex-correction">
                    Richtig wäre <strong>{corrected}</strong>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      {feedback && (
        <div className="ex-note" role="status">
          <strong>{free(q) ? "Musterlösung" : "Erklärung"}</strong>
          <div>{rich(q.why)}</div>
          {q.solutionGraph && <Diagram graph={q.solutionGraph} />}
          <small>{q.source}</small>
        </div>
      )}
    </section>
  );
}

export function Question(props: Props) {
  return <Exercise key={props.q.id} {...props} />;
}
