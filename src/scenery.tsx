// Fixed seed keeps the pixel landscape still while Ember moves.
export default function Sky() {
  let seed = 812;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  return (
    <svg
      className="sky"
      aria-hidden="true"
      viewBox="0 0 300 130"
      shapeRendering="crispEdges"
      preserveAspectRatio="xMaxYMax slice"
    >
      <defs>
        <linearGradient id="twilight" x2="0" y2="1">
          <stop stopColor="#2b2351" />
          <stop offset=".62" stopColor="#8056aa" />
          <stop offset="1" stopColor="#ff9a8b" />
        </linearGradient>
        <g id="fir">
          <path d="M0 0l-2 6h1l-4 5h3l-5 7h3l-5 7h7v4h4v-4h7l-5-7h3l-5-7h3l-4-5h1Z" />
        </g>
      </defs>
      <rect width="300" height="130" fill="url(#twilight)" />
      {Array.from({ length: 83 }, (_, i) => (
        <path
          key={i}
          transform={
            "translate(" +
            Math.floor(rand() * 300) +
            " " +
            Math.floor(rand() * 78) +
            ")"
          }
          fill="#ffe5ce"
          opacity={0.35 + rand() * 0.65}
          d={i % 9 ? "M0 0h1v1H0Z" : "M0 0h1v2h2v1H1v2H0V3h-2V2h2Z"}
        />
      ))}
      <path
        fill="#fff1d2"
        d="M266 16h-4v2h-3v3h-2v8h2v3h3v2h8v-2h3v-3h2v-3h-2v2h-7v-2h-3v-7h3Z"
      />
      {["#62478c", "#493978", "#322958", "#211e42"].map((color, j) => (
        <g key={color} fill={color}>
          {Array.from({ length: 151 }, (_, i) => {
            const h = Math.round(
              78 +
                j * 12 +
                Math.sin(i * 0.112 + j * 2) * 10 +
                Math.sin(i * 0.31) * 3 +
                rand() * 2,
            );
            return (
              <g key={i}>
                <rect x={i * 2} y={h} width="2" height="65" />
                {j > 1 && i % 2 === 0 && (
                  <use
                    href="#fir"
                    transform={
                      "translate(" +
                      i * 2 +
                      " " +
                      (h + 5) +
                      ") scale(" +
                      (0.16 + rand() * 0.42) +
                      ") translate(0 -28)"
                    }
                  />
                )}
              </g>
            );
          })}
        </g>
      ))}
      <path
        d="M155 130v-5h18v-8h14v-5h8v-4h55v4h13v6h16v6h21v6Z"
        fill="#14182f"
      />
      <path d="M186 113h9v-5h55v4h10v3h-13v-3h-47v3h-14Z" fill="#936498" />
      <g fill="#141830">
        <use href="#fir" transform="translate(287 51) scale(2.6)" />
        <use href="#fir" transform="translate(269 82) scale(1.6)" />
        <use href="#fir" transform="translate(135 69) scale(2.3)" />
      </g>
    </svg>
  );
}
