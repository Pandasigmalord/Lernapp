import { useState } from "react";
import { Diagram } from "./Graph";
import type { Graph } from "./types";
import { rich } from "./rich";
import { ArrowRight } from "lucide-react";

/** One graph drives the visual selection and a keyboard-friendly walkthrough. */
export default function Explore({ graph }: { graph: Graph }) {
  const [trail, set] = useState<string[]>([]);
  const current = graph.nodes.find((n) => n.id === trail.at(-1));
  const label = (id: string) => {
    const n = graph.nodes.find((n) => n.id === id)!;
    return n.label || n.shape.toUpperCase();
  };
  const first =
    graph.nodes.find(
      (n) =>
        !graph.edges.some(([, to]) => to === n.id) &&
        !["org", "info", "data", "store", "it"].includes(n.shape),
    ) || graph.nodes[0];
  const select = (id: string) => {
    set([...trail.slice(-60), id]);
  };
  const routes = graph.edges.filter(([a]) => current?.id === a);
  return (
    <div className="walk">
      <Diagram
        graph={graph}
        selected={current ? [current.id] : []}
        onSelect={select}
      />
      {current ? (
        <div className="stack" aria-live="polite">
          <div className="row">
            <strong>{label(current.id)}</strong>
            <button onClick={() => set(trail.slice(0, -1))}>Zurück</button>
          </div>
          {current.parts && (
            <div>
              <small>Teilprozesse</small>
              <ul>
                {current.parts.map((x) => (
                  <li key={x}>{rich(x)}</li>
                ))}
              </ul>
            </div>
          )}
          {routes.length ? (
            <>
              <p>Folge einer ausgehenden Verbindung.</p>
              <div className="wrap">
                {routes.map(([, to, tag], i) => (
                  <button key={i} onClick={() => select(to)}>
                    {tag &&
                      !["dashed", "solid", "message", "association"].includes(
                        tag,
                      ) &&
                      tag + " · "}
                    {label(to)} <ArrowRight size={16} />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <p>Hier gibt es keine weitere ausgehende Verbindung.</p>
          )}
          <button onClick={() => set([])}>Auswahl aufheben</button>
        </div>
      ) : (
        <button onClick={() => select(first.id)}>
          Ablauf erkunden <ArrowRight size={17} />
        </button>
      )}
    </div>
  );
}
