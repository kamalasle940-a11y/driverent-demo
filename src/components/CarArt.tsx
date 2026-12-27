import type { Car } from "@/lib/cars";

/** Original SVG car silhouettes — no external images. */
const BODY: Record<Car["body"], string> = {
  hatch: "M18 118 L30 84 Q34 72 52 70 L96 66 Q118 40 156 38 L214 38 Q246 40 264 66 L306 74 Q330 78 334 96 L336 118 Q336 128 326 128 L300 128 A30 30 0 0 0 240 128 L116 128 A30 30 0 0 0 56 128 L28 128 Q16 128 18 118 Z",
  sedan: "M12 118 L26 92 Q30 82 54 78 L104 72 Q128 44 168 42 L216 42 Q250 44 272 70 L318 80 Q340 86 342 102 L342 118 Q342 128 332 128 L302 128 A30 30 0 0 0 242 128 L114 128 A30 30 0 0 0 54 128 L22 128 Q10 128 12 118 Z",
  suv: "M16 120 L22 78 Q24 64 42 62 L84 58 Q98 30 132 28 L238 28 Q272 30 288 58 L322 66 Q340 72 340 92 L340 120 Q340 130 330 130 L304 130 A31 31 0 0 0 242 130 L114 130 A31 31 0 0 0 52 130 L26 130 Q14 130 16 120 Z",
  sport: "M8 120 L30 96 Q44 82 92 76 Q128 48 178 46 L222 48 Q258 52 282 74 L326 88 Q346 96 346 112 L346 120 Q346 130 336 130 L304 130 A30 30 0 0 0 244 130 L112 130 A30 30 0 0 0 52 130 L18 130 Q6 130 8 120 Z",
  van: "M14 122 L18 66 Q20 48 40 46 L268 42 Q306 42 326 72 L338 96 Q342 106 342 122 Q342 132 332 132 L304 132 A31 31 0 0 0 242 132 L114 132 A31 31 0 0 0 52 132 L24 132 Q12 132 14 122 Z",
};
const GLASS: Record<Car["body"], string> = {
  hatch: "M104 66 Q124 46 156 44 L176 44 L176 66 Z M186 44 L212 44 Q236 46 252 66 L186 66 Z",
  sedan: "M112 71 Q132 50 166 48 L178 48 L178 71 Z M188 48 L214 48 Q242 50 260 71 L188 71 Z",
  suv: "M92 57 Q104 36 134 34 L172 34 L172 57 Z M182 34 L236 34 Q262 36 276 57 L182 57 Z",
  sport: "M104 74 Q134 54 176 52 L190 52 L190 74 Z M200 53 L220 54 Q248 58 268 74 L200 74 Z",
  van: "M34 58 L160 54 L160 84 L32 86 Z M170 54 L262 52 Q292 52 308 78 L310 84 L170 84 Z",
};

export default function CarArt({ car, large }: { car: Car; large?: boolean }) {
  const gid = `g-${car.id}${large ? "-l" : ""}`;
  return (
    <svg viewBox="0 0 354 160" className="car-art" role="img" aria-label={car.name}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={car.color} />
          <stop offset="100%" stopColor={car.color2} />
        </linearGradient>
      </defs>
      <ellipse cx="177" cy="140" rx="158" ry="10" fill="rgba(0,0,0,.28)" />
      <path d={BODY[car.body]} fill={`url(#${gid})`} />
      <path d={GLASS[car.body]} fill="rgba(15,23,42,.82)" />
      <rect x="330" y="94" width="12" height="8" rx="3" fill="#fff7ae" />
      <rect x="12" y="96" width="10" height="8" rx="3" fill="#ff5252" />
      {[84, 272].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="128" r="27" fill="#111" />
          <circle cx={cx} cy="128" r="15" fill="#cfd8dc" />
          <circle cx={cx} cy="128" r="5" fill="#37474f" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <line key={a} x1={cx} y1="128" x2={cx + 13 * Math.cos((a * Math.PI) / 180)} y2={128 + 13 * Math.sin((a * Math.PI) / 180)} stroke="#78909c" strokeWidth="3" />
          ))}
        </g>
      ))}
    </svg>
  );
}
