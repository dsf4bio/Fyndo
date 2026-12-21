/** The FYNDO robot, with a magnifying glass and a discount label. Decorative. */
export function HeroArt({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 320 300" className={className}>
      <defs>
        <linearGradient id="shell" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0.35" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c3d2f2" />
        </linearGradient>
        <linearGradient id="blue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a8bff" />
          <stop offset="1" stopColor="#0f43b8" />
        </linearGradient>
        <linearGradient id="visor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b2a63" />
          <stop offset="1" stopColor="#0b1437" />
        </linearGradient>
        <linearGradient id="label" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffc648" />
          <stop offset="1" stopColor="#ff9416" />
        </linearGradient>
      </defs>

      <circle cx="172" cy="148" r="138" fill="#c9dcff" opacity="0.55" />
      <ellipse cx="180" cy="284" rx="88" ry="9" fill="#0b1437" opacity="0.12" />

      {/* Legs */}
      <rect x="146" y="238" width="28" height="42" rx="13" fill="url(#shell)" />
      <rect x="188" y="238" width="28" height="42" rx="13" fill="url(#shell)" />
      <path d="M140 284 V278 Q140 266 152 266 H164 Q176 266 176 278 V284 Z" fill="url(#blue)" />
      <path d="M186 284 V278 Q186 266 198 266 H210 Q222 266 222 278 V284 Z" fill="url(#blue)" />

      {/* Arm and label on the right */}
      <path d="M222 188 Q252 190 256 210" fill="none" stroke="#9db4e4" strokeWidth="18" strokeLinecap="round" />
      <path d="M257 214 Q258 222 262 230" fill="none" stroke="#0b1437" strokeWidth="3" strokeLinecap="round" />
      <g transform="rotate(-12 264 250)">
        <path d="M240 244 L258 227 Q264 222 270 227 L288 244 V280 Q288 288 280 288 H248 Q240 288 240 280 Z" fill="url(#label)" />
        <circle cx="264" cy="238" r="4.5" fill="#fff3d6" />
        <g stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" fill="none">
          <path d="M273 254 L255 276" />
          <circle cx="256" cy="257" r="3.5" strokeWidth="4" />
          <circle cx="272" cy="273" r="3.5" strokeWidth="4" />
        </g>
      </g>
      <circle cx="256" cy="211" r="12" fill="url(#blue)" />

      {/* Body */}
      <rect x="134" y="168" width="94" height="86" rx="36" fill="url(#shell)" />
      <rect x="160" y="160" width="42" height="16" rx="8" fill="#0b1437" />
      <circle cx="181" cy="211" r="16" fill="url(#blue)" />
      <circle cx="181" cy="211" r="7" fill="#9fe8ff" />

      {/* Head */}
      <path d="M181 48 V26" stroke="#0b1437" strokeWidth="5" strokeLinecap="round" />
      <circle cx="181" cy="21" r="9" fill="url(#blue)" />
      <rect x="92" y="88" width="24" height="46" rx="12" fill="url(#blue)" />
      <rect x="246" y="88" width="24" height="46" rx="12" fill="url(#blue)" />
      <rect x="104" y="44" width="154" height="124" rx="54" fill="url(#shell)" />
      <rect x="120" y="66" width="122" height="82" rx="36" fill="url(#visor)" />
      <path d="M136 96 Q138 80 156 77" fill="none" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="157" cy="103" rx="9" ry="12" fill="#5fe0ff" />
      <ellipse cx="205" cy="103" rx="9" ry="12" fill="#5fe0ff" />
      <path d="M168 125 Q181 136 194 125" fill="none" stroke="#5fe0ff" strokeWidth="5" strokeLinecap="round" />

      {/* Arm and glass on the left, in front of everything */}
      <path d="M140 194 Q116 206 98 224" fill="none" stroke="#9db4e4" strokeWidth="18" strokeLinecap="round" />
      <path d="M78 194 L104 240" stroke="#0b1437" strokeWidth="14" strokeLinecap="round" />
      <circle cx="58" cy="159" r="35" fill="#ffffff" fillOpacity="0.8" stroke="url(#blue)" strokeWidth="11" />
      <g stroke="#0d8038" strokeWidth="6.5" strokeLinecap="round" fill="none">
        <path d="M70 145 L46 174" />
        <circle cx="47" cy="148" r="5" strokeWidth="5.5" />
        <circle cx="69" cy="171" r="5" strokeWidth="5.5" />
      </g>
      <circle cx="95" cy="225" r="13" fill="url(#blue)" />

      <g stroke="#4a8bff" strokeWidth="6" strokeLinecap="round">
        <path d="M52 78 L36 66" /><path d="M72 56 L62 38" /><path d="M42 104 L22 100" />
      </g>
    </svg>
  );
}
