// Animated delivery-truck landscape for the footer. Pure SVG, no images, no JS animation.
export default function DeliveryRoad() {
  const road = 'M -20 148 C 70 118, 120 152, 200 126 S 330 98, 420 122';
  return (
    <div className="w-full overflow-hidden" aria-hidden="true">
      <svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice" className="block h-32 w-full sm:h-44">
        <defs>
          <linearGradient id="drSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff7ed" />
            <stop offset="1" stopColor="#fed7aa" />
          </linearGradient>
        </defs>
        <rect width="400" height="160" fill="url(#drSky)" />
        <circle cx="318" cy="52" r="22" fill="#fdba74" opacity="0.8" />
        <path d="M0 110 Q60 62 130 104 T270 96 T400 90 V160 H0Z" fill="#fdba74" />
        <path d="M0 128 Q80 90 160 122 T320 112 T400 118 V160 H0Z" fill="#fb923c" />
        <path d={road} fill="none" stroke="#57534e" strokeWidth="15" strokeLinecap="round" />
        <path d={road} fill="none" stroke="#fde68a" strokeWidth="1.4" strokeDasharray="6 7" />
        <path d="M0 148 Q90 130 200 150 T400 144 V160 H0Z" fill="#ea580c" />
        <g>
          <animateMotion dur="14s" repeatCount="indefinite" rotate="auto" path={road} />
          <g transform="translate(0,-9)">
            <rect x="-14" y="-13" width="17" height="12" rx="1.5" fill="#fff" stroke="#9a3412" strokeWidth="0.8" />
            <path d="M3 -10 h6 l4 5 v4 h-10z" fill="#f97316" stroke="#9a3412" strokeWidth="0.8" />
            <rect x="6" y="-8.5" width="4" height="3" fill="#bae6fd" />
            <text x="-5.5" y="-4.5" fontSize="4.2" fontWeight="800" fill="#ea580c" textAnchor="middle">BAZZO</text>
            <circle cx="-8" cy="0" r="2.4" fill="#292524" />
            <circle cx="8" cy="0" r="2.4" fill="#292524" />
          </g>
        </g>
      </svg>
    </div>
  );
}
