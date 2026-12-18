import { useEffect, useRef, useState } from "react";
import "./ember.css";

export const moods = [
  "idle",
  "happy",
  "sad",
  "thinking",
  "excited",
  "sleeping",
  "celebrating",
  "encouraging",
  "surprised",
  "reading",
];
type Props = {
  mood?: string;
  hidden?: boolean;
  still?: boolean;
  size?: number;
};

function useInactivity(active: boolean) {
  const [sleeping, setSleeping] = useState(false);
  useEffect(() => {
    setSleeping(false);
    if (!active) return;
    let timer: number;
    function reset() {
      window.clearTimeout(timer);
      setSleeping(false);
      timer = window.setTimeout(() => setSleeping(true), 90000);
    }
    reset();
    const actions = [
      "pointerdown",
      "keydown",
      "scroll",
      "focus",
      "pointermove",
    ];
    actions.forEach((action) =>
      window.addEventListener(action, reset, { passive: true }),
    );
    return () => {
      actions.forEach((action) => window.removeEventListener(action, reset));
      window.clearTimeout(timer);
    };
  }, [active]);
  return active && sleeping;
}

export default function Ember({
  mood = "idle",
  hidden = false,
  still = false,
  size = 96,
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const sleeping = useInactivity(
    !hidden && ["idle", "reading", "thinking"].includes(mood),
  );
  const expression = sleeping ? "sleeping" : mood;
  useEffect(() => {
    const el = ref.current;
    if (!el || still || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      el.style.animationPlayState = entry.isIntersecting ? "running" : "paused";
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [hidden, still, expression]);
  if (hidden) return null;
  const row = Math.max(0, moods.indexOf(expression));
  return (
    <span
      key={expression}
      ref={ref}
      aria-hidden="true"
      data-mood={moods[row]}
      className={"ember-sprite" + (still ? " ember-still" : "")}
      style={{
        width: size,
        height: size,
        backgroundImage: "url(" + import.meta.env.BASE_URL + "ember.png)",
        backgroundPositionY: (row * 100) / (moods.length - 1) + "%",
      }}
    />
  );
}

export function Expressions({ still }: { still: boolean }) {
  const [open, show] = useState(false);
  const labels = [
    "Ruhig",
    "Fröhlich",
    "Traurig",
    "Nachdenklich",
    "Aufgeregt",
    "Schlafend",
    "Feiernd",
    "Ermutigend",
    "Überrascht",
    "Lesend",
  ];
  return (
    <details onToggle={(e) => show(e.currentTarget.open)}>
      <summary>Embers zehn Animationen ansehen</summary>
      {open && (
        <div className="emotions">
          {moods.map((m, i) => (
            <div key={m}>
              <Ember size={92} mood={m} still={still} />
              {labels[i]}
            </div>
          ))}
        </div>
      )}
    </details>
  );
}
