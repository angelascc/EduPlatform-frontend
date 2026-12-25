import type { Course } from "@/lib/courses";

const art = {
  rag: ["#240a57", "#8a4bf6", "#dfbcff"],
  ai: ["#082e36", "#09857b", "#86ffe1"],
  ruby: ["#480f39", "#cc3256", "#ffb488"],
  python: ["#081e4a", "#206ac1", "#a6e2ff"],
  code: ["#252059", "#5148cd", "#d7d2ff"],
};

function topic(course: Pick<Course, "id" | "title" | "categories">) {
  const text = [
    course.title,
    ...course.categories.map((c) => c.category.name),
  ].join(" ");
  if (/\brag\b/i.test(text)) return "rag";
  if (/python/i.test(text)) return "python";
  if (/ruby/i.test(text)) return "ruby";
  if (/learning|inteligencia|\bai\b/i.test(text)) return "ai";
  return "code";
}

export function Cover({
  course,
}: {
  course: Pick<Course, "id" | "title" | "categories">;
}) {
  const kind = topic(course);
  const [dark, mid, light] = art[kind];
  const id = "cover" + course.id;
  const gradient = `url(#${id}-fill)`;
  const nodes = [
    [104, 162, 220],
    [80, 134, 188, 242],
    [110, 162, 214],
  ];
  return (
    <svg aria-hidden="true" viewBox="0 0 576 324" className="block w-full">
      <defs>
        <linearGradient id={id} x2="1" y2="1">
          <stop stopColor={dark} />
          <stop offset="1" stopColor={mid} />
        </linearGradient>
        <linearGradient id={id + "-fill"} x2=".8" y2="1">
          <stop stopColor="white" />
          <stop offset=".55" stopColor={light} />
          <stop offset="1" stopColor={mid} />
        </linearGradient>
        <pattern
          id={id + "-dots"}
          width="25"
          height="25"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="1.6" fill="white" opacity=".23" />
        </pattern>
      </defs>
      <path fill={`url(#${id})`} d="M0 0h576v324H0z" />
      <path fill={`url(#${id}-dots)`} d="M0 0h576v324H0z" />
      {[0, 1, 2].map((i) => (
        <ellipse
          key={i}
          cx="288"
          cy="162"
          rx={340 - i * 24}
          ry={96 + i * 20}
          transform="rotate(-22 288 162)"
          stroke={light}
          strokeWidth="1.5"
          opacity=".22"
          fill="none"
        />
      ))}
      {kind === "rag" && (
        <>
          {[65, 32, 0].map((y) => (
            <g key={y} transform={`translate(0 ${y})`}>
              <path
                d="M168 116v18l120 64 120-64v-18"
                fill={mid}
                stroke={light}
                strokeWidth="2"
              />
              <path
                d="M168 116l120-61 120 61-120 62Z"
                fill={y ? dark : gradient}
                stroke="white"
                strokeWidth="2"
              />
            </g>
          ))}
          <path d="M248 116l47-24 36 18-48 24z" fill={mid} />
          <path
            d="M402 32Q402 80 356 83Q400 86 402 131Q406 86 449 83Q405 80 402 32"
            fill="white"
          />
        </>
      )}
      {kind === "ai" &&
        nodes.map((row, i) => (
          <g key={i}>
            {row.map((y) =>
              nodes[i + 1]?.map((z) => (
                <line
                  key={y + "-" + z}
                  x1={158 + 130 * i}
                  x2={288 + 130 * i}
                  y1={y}
                  y2={z}
                  stroke={light}
                  strokeWidth="2"
                  opacity=".7"
                />
              )),
            )}
            {row.map((y) => (
              <circle
                key={y}
                cx={158 + 130 * i}
                cy={y}
                r="18"
                fill={gradient}
                stroke="white"
                strokeWidth="2"
              />
            ))}
          </g>
        ))}
      {kind === "ruby" && (
        <g stroke="#ffd0c9" strokeWidth="2" strokeLinejoin="round">
          <path d="M150 128l69-66h138l69 66-138 147Z" fill="#f44259" />
          <path d="M150 128l69-66 14 66 55 147Z" fill="#ff8b71" />
          <path d="M219 62h138l-69 66Z" fill={gradient} />
          <path d="M233 128l55-66 55 66Z" fill="#ffd1b2" />
          <path d="M288 275l55-147h83Z" fill="#9b113d" />
          <path d="M343 128l14-66 69 66Z" fill="#ff775b" />
        </g>
      )}
      {kind === "python" &&
        [0, 180].map((angle) => (
          <g key={angle} transform={`rotate(${angle} 288 162)`}>
            <path
              fill={angle ? "#ffda53" : gradient}
              d="M234 102V83Q234 52 288 52T342 83V130Q342 157 315 157H261Q223 157 223 195V212H206Q177 212 177 162T206 112H288V102Z"
            />
            <circle cx="258" cy="80" r="8" fill={dark} />
          </g>
        ))}
      {kind === "code" && (
        <path
          d="M224 105l-70 57 70 57m128-114 70 57-70 57M315 74l-54 176"
          fill="none"
          stroke={gradient}
          strokeWidth="24"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
