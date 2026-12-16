import type { ReactNode } from 'react';

// Animated delivery-truck landscape for the footer.
// Pure SVG (no images, no JS). Phone and desktop get their own scene so neither is stretched.

function Sun({ id, x, y, r }: { id: string; x: number; y: number; r: number }) {
  const big = Math.min(r * 4.2, y - 1);
  return (
    <g>
      <defs>
        <radialGradient id={`${id}Halo`}>
          <stop offset="0" stopColor="#fff3c4" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#fdba74" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fdba74" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}Core`} cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#fffbe6" />
          <stop offset="0.55" stopColor="#fde68a" />
          <stop offset="1" stopColor="#fb923c" />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={big} fill={`url(#${id}Halo)`}>
  <animate attributeName="r" values={`${big * 0.9};${big};${big * 0.9}`} dur="6s" repeatCount="indefinite" />
      </circle>
      <circle cx={x} cy={y} r={r * 1.7} fill="#fff7d6" opacity="0.35" />
      <circle cx={x} cy={y} r={r} fill={`url(#${id}Core)`} />
    </g>
  );
}

function Cloud({ x, y, s = 1, dur = 40 }: { x: number; y: number; s?: number; dur?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity="0.75" fill="#fff">
      <animateTransform attributeName="transform" type="translate" additive="sum" values="0 0; 24 0; 0 0" dur={`${dur}s`} repeatCount="indefinite" />
      <ellipse cx="0" cy="0" rx="14" ry="4.5" />
      <ellipse cx="-6" cy="-3" rx="7" ry="4.5" />
      <ellipse cx="5" cy="-4" rx="8" ry="5" />
    </g>
  );
}

function Truck({ path, dur }: { path: string; dur: string }) {
  return (
    <g>
      <animateMotion dur={dur} repeatCount="indefinite" rotate="auto" path={path} />
      <g transform="translate(0,-9)">
        <rect x="-14" y="-13" width="17" height="12" rx="1.5" fill="#fff" stroke="#9a3412" strokeWidth="0.8" />
        <path d="M3 -10 h6 l4 5 v4 h-10z" fill="#f97316" stroke="#9a3412" strokeWidth="0.8" />
        <rect x="6" y="-8.5" width="4" height="3" fill="#bae6fd" />
        <text x="-5.5" y="-4.5" fontSize="4.2" fontWeight="800" fill="#ea580c" textAnchor="middle">BAZZO</text>
        <circle cx="-8" cy="0" r="2.4" fill="#292524" />
        <circle cx="8" cy="0" r="2.4" fill="#292524" />
      </g>
    </g>
  );
}

export default function DeliveryRoad({ children }: { children?: ReactNode }) {
  const roadM = 'M -20 148 C 70 118, 120 152, 200 126 S 330 98, 420 122';
  const roadD = 'M -20 150 C 200 118, 330 156, 520 128 S 860 98, 1000 124 S 1150 140, 1220 126';
  return (
    <div className="relative w-full overflow-hidden">
      {/* Phone scene */}
      <svg aria-hidden="true" viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" className="block h-44 w-full sm:hidden">
        <defs>
          <linearGradient id="drSkyM" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff7ed" stopOpacity="0" />
            <stop offset="0.45" stopColor="#ffedd5" stopOpacity="0.7" />
            <stop offset="1" stopColor="#fed7aa" />
          </linearGradient>
        </defs>
        <rect width="400" height="200" fill="url(#drSkyM)" />
        <Sun id="sunM" x={318} y={62} r={16} />
        <Cloud x={70} y={38} s={1} dur={44} />
        <Cloud x={200} y={22} s={0.7} dur={36} />
        <path d="M0 110 Q60 62 130 104 T270 96 T400 90 V200 H0Z" fill="#fdba74" />
        <path d="M0 128 Q80 90 160 122 T320 112 T400 118 V200 H0Z" fill="#fb923c" />
        <path d={roadM} fill="none" stroke="#57534e" strokeWidth="15" strokeLinecap="round" />
        <path d={roadM} fill="none" stroke="#fde68a" strokeWidth="1.4" strokeDasharray="6 7" />
        <path d="M0 148 Q90 130 200 150 T400 144 V200 H0Z" fill="#ea580c" />
        <Truck path={roadM} dur="17s" />
      </svg>

      {/* Desktop / tablet scene */}
      <svg aria-hidden="true" viewBox="0 0 1200 200" preserveAspectRatio="xMidYMax slice" className="hidden h-52 w-full sm:block lg:h-60">
        <defs>
          <linearGradient id="drSkyD" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff7ed" stopOpacity="0" />
            <stop offset="0.45" stopColor="#ffedd5" stopOpacity="0.7" />
            <stop offset="1" stopColor="#fed7aa" />
          </linearGradient>
        </defs>
        <rect width="1200" height="200" fill="url(#drSkyD)" />
        <Sun id="sunD" x={930} y={74} r={20} />
        <Cloud x={170} y={40} s={1.3} dur={50} />
        <Cloud x={520} y={26} s={0.9} dur={42} />
        <Cloud x={1060} y={46} s={1.1} dur={46} />
        <path d="M0 108 Q150 56 330 100 T640 94 T960 98 T1200 90 V200 H0Z" fill="#fdba74" />
        <path d="M0 130 Q200 92 400 124 T800 114 T1200 124 V200 H0Z" fill="#fb923c" />
        <path d={roadD} fill="none" stroke="#57534e" strokeWidth="15" strokeLinecap="round" />
        <path d={roadD} fill="none" stroke="#fde68a" strokeWidth="1.4" strokeDasharray="6 7" />
        <path d="M0 152 Q300 134 600 154 T1200 148 V200 H0Z" fill="#ea580c" />
        <Truck path={roadD} dur="30s" />
      </svg>

      {children && (
        <div
          className="absolute inset-x-0 bottom-0 mx-auto flex max-w-6xl flex-col items-center justify-between gap-1 px-4 pb-3 text-center text-[9px] font-semibold text-white sm:flex-row sm:text-xs"
          style={{ textShadow: '0 1px 3px rgba(0,0,0,.45)' }}
        >
          {children}
        </div>
      )}
    </div>
  );
}
