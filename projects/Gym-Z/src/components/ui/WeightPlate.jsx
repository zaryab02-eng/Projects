// The rim and lettering share a coordinate system with the plate face.
export default function WeightPlate() {
  return (
    <svg viewBox="0 0 500 470" aria-hidden="true" className="w-full">
      <defs>
        <linearGradient id="rubber" x2=".8" y2="1">
          <stop stopColor="#606169" />
          <stop offset=".38" stopColor="#292b30" />
          <stop offset="1" stopColor="#101115" />
        </linearGradient>
        <linearGradient id="rim" x2=".2" y2="1">
          <stop stopColor="#16171a" />
          <stop offset=".23" stopColor="#53555c" />
          <stop offset=".62" stopColor="#232428" />
          <stop offset="1" stopColor="#090a0b" />
        </linearGradient>
        <linearGradient id="metal" x2=".8" y2=".6">
          <stop stopColor="#797c80" />
          <stop offset=".5" stopColor="#eee" />
          <stop offset=".7" stopColor="#67686b" />
          <stop offset="1" stopColor="#bbb" />
        </linearGradient>
        <path id="arc" d="M-129 0a129 129 0 1 1 258 0" />
      </defs>
      <ellipse cx="246" cy="439" rx="141" ry="9" fill="#000" opacity=".22" />
      <g transform="translate(232 224) rotate(-17) scale(.86 1)">
        <path fill="url(#rim)" d="M0-211H49a211 211 0 0 1 0 422H0Z" />
        <circle r="211" fill="url(#rubber)" stroke="#606168" />
        <circle r="193" fill="none" stroke="#101114" strokeWidth="3" />
        <circle r="188" fill="none" stroke="#f57932" strokeWidth="6" />
        <circle r="110" fill="url(#rim)" stroke="#111216" strokeWidth="5" />
        <circle r="97" fill="url(#rubber)" stroke="#595a60" />
        <circle r="55" fill="#111216" stroke="#141519" strokeWidth="8" />
        <circle r="43" fill="url(#rim)" stroke="url(#metal)" strokeWidth="16" />
        <ellipse cx="9" rx="26" ry="34" fill="#08090a" />
        {[0, 180].map(angle => (
          <g key={angle} transform={`rotate(${angle})`} textAnchor="middle" fontWeight="900">
            <text fill="#f0f0ef" fontSize="47" letterSpacing="5">
              <textPath href="#arc" startOffset="50%">GYM-Z</textPath>
            </text>
            <path d="M-148 -72a165 165 0 0 0 0 144" fill="none" stroke="#090a0c" strokeWidth="23" strokeLinecap="round" />
            <path d="M-145 -70a161 161 0 0 0 0 140" fill="none" stroke="#535459" strokeWidth="3" strokeLinecap="round" />
            <path d="M-74 -16h12v32h-12zM-89 -10h7v20h-7z" fill="#ff843e" />
          </g>
        ))}
      </g>
    </svg>
  );
}
