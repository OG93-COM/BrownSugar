// SVG lottery wheel. The pointer is at the top; `rotation` turns the wheel.

const SIZE = 400;
const C = SIZE / 2; // centre
const R = 186; // radius

const SLICES = [
  { fill: "#431404", text: "#F6DEC4" },
  { fill: "#DEB072", text: "#2A1208" },
  { fill: "#2F2420", text: "#F6DBA4" },
  { fill: "#B98157", text: "#2A1208" },
];

// Point on the circle; 0° = top, clockwise
function point(deg, radius) {
  const a = (deg * Math.PI) / 180;
  return [C + radius * Math.sin(a), C - radius * Math.cos(a)];
}

function sliceStyle(i, n) {
  // avoid two identical colours side by side (last slice next to the first)
  if (n > 1 && i === n - 1 && i % SLICES.length === 0) return SLICES[2];
  return SLICES[i % SLICES.length];
}

function shorten(name, max) {
  return name.length > max ? `${name.slice(0, max - 1)}…` : name;
}

export default function LotteryWheel({ items, rotation, spinning, winnerId, duration }) {
  const n = items.length;
  const seg = n > 0 ? 360 / n : 360;
  const showLabels = n > 0 && n <= 40;
  const fontSize = n <= 8 ? 17 : n <= 16 ? 13 : n <= 28 ? 10.5 : 8.5;
  const maxChars = n <= 8 ? 16 : n <= 16 ? 18 : 20;
  const done = !spinning && Boolean(winnerId);

  return (
    <div className="wheel">
      <span className="wheel__pointer" aria-hidden="true" />
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="wheel__svg"
        role="img"
        aria-label={`روليت فيها ${n} مشارك`}
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: spinning ? `transform ${duration}ms cubic-bezier(0.12, 0.6, 0.08, 1)` : "none",
        }}
      >
        <circle cx={C} cy={C} r={R + 8} fill="#1c0d06" stroke="#DEB072" strokeWidth="4" />

        {n === 0 && <circle cx={C} cy={C} r={R} fill="#2F2420" />}
        {n === 1 && (
          <circle
            cx={C}
            cy={C}
            r={R}
            fill={SLICES[1].fill}
            className={done && items[0].id === winnerId ? "wheel__slice is-winner" : "wheel__slice"}
          />
        )}

        {n > 1 &&
          items.map((item, i) => {
            const [x1, y1] = point(i * seg, R);
            const [x2, y2] = point((i + 1) * seg, R);
            const largeArc = seg > 180 ? 1 : 0;
            return (
              <path
                key={item.id}
                d={`M${C} ${C} L${x1} ${y1} A${R} ${R} 0 ${largeArc} 1 ${x2} ${y2} Z`}
                fill={sliceStyle(i, n).fill}
                stroke="rgba(246, 219, 164, 0.35)"
                strokeWidth="1"
                className={done && item.id === winnerId ? "wheel__slice is-winner" : "wheel__slice"}
              />
            );
          })}

        {showLabels &&
          items.map((item, i) => {
            const middle = n === 1 ? 0 : (i + 0.5) * seg;
            // left half of the wheel: turn the text 180° so it is never upside down
            const flip = middle > 180;
            return (
              <text
                key={`label-${item.id}`}
                transform={`rotate(${flip ? middle + 90 : middle - 90} ${C} ${C})`}
                x={flip ? C - R + 16 : C + R - 16}
                y={C}
                dy="0.35em"
                direction="rtl"
                textAnchor={flip ? "end" : "start"}
                fontSize={fontSize}
                fontWeight="700"
                fill={n === 1 ? SLICES[1].text : sliceStyle(i, n).text}
              >
                {shorten(item.fullName, maxChars)}
              </text>
            );
          })}

        {n === 0 && (
          <text x={C} y={C + 70} textAnchor="middle" fontSize="16" fill="#A08C7C">
            ما فما حتى اسم
          </text>
        )}

        <circle cx={C} cy={C} r="30" fill="#DEB072" stroke="#1c0d06" strokeWidth="4" />
        <circle cx={C} cy={C} r="12" fill="#431404" />
      </svg>
    </div>
  );
}