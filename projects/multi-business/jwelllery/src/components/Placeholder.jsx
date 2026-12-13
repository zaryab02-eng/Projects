import { useId } from "react";
// Shown when a product has no photo yet. Dark, quiet, with a fine line drawing.
const glyphs = {
  rings: (
    <>
      <circle cx="100" cy="128" r="38" />
      <path d="M84 96 100 70 116 96Z" />
      <path d="M84 96h32" />
    </>
  ),
  earrings: (
    <>
      <path d="M76 70v26M124 70v26" />
      <path d="M76 96c-18 14-18 46 0 56 18-10 18-42 0-56ZM124 96c-18 14-18 46 0 56 18-10 18-42 0-56Z" />
    </>
  ),
  necklaces: (
    <>
      <path d="M52 62c6 70 30 96 48 96s42-26 48-96" />
      <path d="M100 158v14M92 172h16l-8 18Z" />
    </>
  ),
  bangles: (
    <>
      <ellipse cx="100" cy="110" rx="52" ry="22" />
      <ellipse cx="100" cy="132" rx="52" ry="22" />
      <ellipse cx="100" cy="154" rx="52" ry="22" />
    </>
  ),
  silver: (
    <>
      <path d="M60 70h80l-10 90H70Z" />
      <path d="M72 100h56" />
    </>
  ),
};

export default function Placeholder({ category = "rings", metal = "gold", variant = 0 }) {
  const stroke = metal === "silver" ? "#cfd3d8" : "#C9A24B";
  const glow = metal === "silver" ? "#25272b" : "#241d0f";
  const id = useId();
  return (
    <svg
      viewBox="0 0 200 250"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={id} cx={variant % 2 ? "30%" : "70%"} cy="35%" r="85%">
          <stop offset="0" stopColor={glow} />
          <stop offset="1" stopColor="#0b0a08" />
        </radialGradient>
      </defs>
      <rect width="200" height="250" fill={`url(#${id})`} />
      <g
        fill="none"
        stroke={stroke}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.85"
        transform="translate(0 -4)"
      >
        {glyphs[category] ?? glyphs.rings}
      </g>
    </svg>
  );
}
