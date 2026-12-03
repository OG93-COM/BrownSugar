// Inline SVG icons (no icon library needed).

const base = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    focusable: "false",
  };
  
  export function PinIcon(props) {
    return (
      <svg {...base} {...props} fill="currentColor" stroke="none">
        <path d="M12 2.5a7 7 0 0 0-7 7c0 5.1 6.1 11.2 6.4 11.5a.85.85 0 0 0 1.2 0c.3-.3 6.4-6.4 6.4-11.5a7 7 0 0 0-7-7Zm0 9.7a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 0 1 0 5.4Z" />
      </svg>
    );
  }
  
  export function UserIcon(props) {
    return (
      <svg {...base} {...props}>
        <circle cx="12" cy="8" r="4" />
        <path d="M4.5 20.5c1.2-3.7 4.1-5.5 7.5-5.5s6.3 1.8 7.5 5.5" />
      </svg>
    );
  }
  
  export function PhoneIcon(props) {
    return (
      <svg {...base} {...props}>
        <path d="M6.6 3.5h2.6l1.4 4-2 1.3a12 12 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z" />
      </svg>
    );
  }
  
  export function CalendarIcon(props) {
    return (
      <svg {...base} {...props}>
        <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
        <path d="M3.5 10h17M8 3v4M16 3v4" />
        <path d="M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 17h.01M12 17h.01" strokeWidth="2.4" />
      </svg>
    );
  }
  
  export function ChevronDownIcon(props) {
    return (
      <svg {...base} {...props} width={16} height={16}>
        <path d="m6 9 6 6 6-6" />
      </svg>
    );
  }
  
  /** Arrow pointing "forward" in RTL (to the left) */
  export function ArrowIcon(props) {
    return (
      <svg {...base} {...props} strokeWidth={2}>
        <path d="M19 12H5M11 6l-6 6 6 6" />
      </svg>
    );
  }
  
  export function AlertIcon(props) {
    return (
      <svg {...base} {...props} width={15} height={15} strokeWidth={2}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7.5v5M12 16.2h.01" />
      </svg>
    );
  }
  
  export function CheckIcon(props) {
    return (
      <svg {...base} {...props} viewBox="0 0 64 64" width={64} height={64} strokeWidth={4}>
        <circle className="check__ring" cx="32" cy="32" r="28" />
        <path className="check__tick" d="m20 33 8.5 8.5L45 23" strokeWidth={5} />
      </svg>
    );
  }
  
  export function GiftIcon(props) {
    return (
      <svg viewBox="0 0 64 64" width={58} height={58} aria-hidden="true" focusable="false" {...props}>
        <defs>
          <linearGradient id="gift-box" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFF9F0" />
            <stop offset="1" stopColor="#EAD9C3" />
          </linearGradient>
          <linearGradient id="gift-ribbon" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F6D79C" />
            <stop offset="1" stopColor="#B98157" />
          </linearGradient>
        </defs>
        <rect x="10" y="27" width="44" height="30" rx="3" fill="url(#gift-box)" />
        <rect x="7" y="19" width="50" height="11" rx="2.5" fill="#FBF3E8" />
        <rect x="28.5" y="19" width="7" height="38" fill="url(#gift-ribbon)" />
        <path d="M32 19c-3-7-12-10-13.5-5.5S25 19 32 19Zm0 0c3-7 12-10 13.5-5.5S39 19 32 19Z" fill="none" stroke="url(#gift-ribbon)" strokeWidth="3.2" strokeLinejoin="round" />
      </svg>
    );
  }