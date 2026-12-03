import { useId } from "react";

/** Title on a gold brush stroke (inline SVG, no image file). */
export default function BrushTitle({ children, as: Tag = "h2", size = "lg" }) {
  const id = useId().replace(/:/g, "");

  return (
    <Tag className={`brush brush--${size}`}>
      <svg className="brush__stroke" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={`g-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F6DBA4" />
            <stop offset="0.45" stopColor="#E2B474" />
            <stop offset="1" stopColor="#B98157" />
          </linearGradient>
          <filter id={`f-${id}`} x="-5%" y="-20%" width="110%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035 0.8" numOctaves="2" seed="7" />
            <feDisplacementMap in="SourceGraphic" scale="16" />
          </filter>
        </defs>
        <path
          d="M18 24 C110 12 280 8 386 20 L392 50 L380 80 C280 94 120 92 14 82 L8 52 Z"
          fill={`url(#g-${id})`}
          filter={`url(#f-${id})`}
        />
      </svg>
      <span className="brush__text">{children}</span>
    </Tag>
  );
}