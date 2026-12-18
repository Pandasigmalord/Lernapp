import { useState } from "react";
import Explore from "./Explore";
import { rich } from "./rich";
import type { Lesson } from "./types";

export function Theory({ lesson }: { lesson: Lesson }) {
  return (
    <>
      {lesson.sections.map((s) => (
        <section className="panel stack" key={s.title}>
          <h2>{s.title}</h2>
          <p className="prose">{rich(s.body)}</p>
          {s.graph && <Explore graph={s.graph} />}
        </section>
      ))}
    </>
  );
}

// Only mount interactive diagrams when someone actually opens the explanation.
export function Reference({ lesson }: { lesson: Lesson }) {
  const [open, setOpen] = useState(false);
  return (
    <details
      className="reference"
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary>Theorie nachlesen</summary>
      {open && (
        <div className="stack">
          <Theory lesson={lesson} />
        </div>
      )}
    </details>
  );
}
