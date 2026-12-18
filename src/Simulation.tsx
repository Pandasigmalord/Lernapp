export default function Simulation({
  load,
  set,
}: {
  load: number;
  set: (n: number) => void;
}) {
  const buffer = (480 * (100 - load)) / 100;
  return (
    <section className="panel stack">
      <small>Planspiel · IT-Wartung</small>
      <h2>Was passiert bei einem Notfall?</h2>
      <p>
        Deine Schicht dauert acht Stunden. Ein Server fällt aus. Du brauchst 90
        Minuten für die Reparatur. Wie viel geplante Arbeit musst du
        verschieben?
      </p>
      <label>
        Auslastung <strong>{load} %</strong>
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={load}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      <div className="bar" style={{ height: 20, background: "var(--purple)" }}>
        <div style={{ width: load + "%" }} />
      </div>
      <div className="row" aria-live="polite">
        <b>{480 - Math.round(buffer)} min verplant</b>
        <strong>{Math.round(buffer)} min Puffer</strong>
      </div>
      <div className="note">
        {buffer >= 90
          ? "Reparatur passt in den Puffer. " +
            Math.round(buffer - 90) +
            " Minuten bleiben übrig."
          : Math.round(90 - buffer) +
            " Minuten fehlen. Priorisiere Aufgaben oder eskaliere an eine Vertretung."}{" "}
        Verzögerungsrisiko im Modell bei einer gleichverteilten Störung zwischen
        0 und 120 Minuten{" "}
        <b>{Math.round(Math.max(0, 1 - buffer / 120) * 100)} %</b>.
      </div>
      <p>
        Je voller der Plan, desto weniger Spielraum bleibt für dringende
        Anfragen. Didaktisches Beispiel mit frei gewählten Werten, keine
        Betriebsdaten.
      </p>
    </section>
  );
}
