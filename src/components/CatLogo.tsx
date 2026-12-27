interface CatLogoProps {
  size?: number;
  className?: string;
  isThinking?: boolean;
}

/**
 * Animated illustrated Cat brand logo — gentle head float, blinking eyes,
 * twitching ears, wiggling whiskers, and a tiny pink bow with a golden bell.
 */
export function CatLogo({
  size = 32,
  className = "",
  isThinking = false,
}: CatLogoProps) {
  return (
    <div
      style={{ width: size, height: size }}
      className={`shrink-0 rounded-full overflow-hidden border border-[#e6d6c3] dark:border-[#3e3e3e] bg-gradient-to-b from-[#fff7ec] to-[#f8e7d3] dark:from-[#2b2927] dark:to-[#201e1c] flex items-center justify-center select-none ${
        isThinking ? "cat-logo-thinking" : ""
      } ${className}`}
      role="img"
      aria-label="Cat"
    >
      <svg
        viewBox="0 0 100 100"
        className="h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="catFur" cx="50%" cy="38%" r="58%">
            <stop offset="0%" stopColor="#fffdf9" />
            <stop offset="68%" stopColor="#f7e4cd" />
            <stop offset="100%" stopColor="#e8c39b" />
          </radialGradient>
          <radialGradient id="catEyeGrad" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#4f9cf9" />
            <stop offset="48%" stopColor="#1e4b8f" />
            <stop offset="100%" stopColor="#0f1d36" />
          </radialGradient>
        </defs>

        <g className="cat-logo-head">
          {/* Left ear */}
          <g className="cat-logo-ear-left">
            <path
              d="M21 43 L16 14 Q20 11 26 15 L42 29 Z"
              fill="#e9c49a"
              stroke="#7c5636"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M23 36 L20 20 L35 30 Z" fill="#f7b7c2" />
          </g>

          {/* Right ear */}
          <g className="cat-logo-ear-right">
            <path
              d="M79 43 L84 14 Q80 11 74 15 L58 29 Z"
              fill="#e9c49a"
              stroke="#7c5636"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M77 36 L80 20 L65 30 Z" fill="#f7b7c2" />
          </g>

          {/* Soft neck/chest fluff */}
          <path
            d="M32 76 Q50 88 68 76 L72 95 L28 95 Z"
            fill="#fff8ef"
            stroke="#7c5636"
            strokeWidth="2"
          />

          {/* Fluffy head */}
          <path
            d="M17 55 C17 34 32 25 50 25 C68 25 83 34 83 55 C83 72 69 81 50 81 C31 81 17 72 17 55 Z"
            fill="url(#catFur)"
            stroke="#7c5636"
            strokeWidth="2.5"
          />

          {/* Subtle forehead stripes */}
          <path
            d="M44 29 Q46 34 45 38 M50 27 Q50 33 50 39 M56 29 Q54 34 55 38"
            stroke="#d49e6a"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
            opacity="0.7"
          />

          {/* Side cheek fluff */}
          <path
            d="M16 58 Q12 60 15 64 Q13 67 19 68"
            fill="#f7e4cd"
            stroke="#7c5636"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M84 58 Q88 60 85 64 Q87 67 81 68"
            fill="#f7e4cd"
            stroke="#7c5636"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Rosy blush cheeks */}
          <ellipse cx="29" cy="61" rx="6.2" ry="3.8" fill="#f7a8b8" opacity="0.58" />
          <ellipse cx="71" cy="61" rx="6.2" ry="3.8" fill="#f7a8b8" opacity="0.58" />

          {/* Left blinking eye */}
          <g className="cat-logo-eye">
            <ellipse cx="36" cy="51.5" rx="8.2" ry="8.8" fill="url(#catEyeGrad)" />
            <ellipse cx="36" cy="52" rx="4.4" ry="5.1" fill="#0b1220" />
            <circle cx="33" cy="47.5" r="2.8" fill="#ffffff" className="cat-logo-sparkle" />
            <circle cx="39.2" cy="55.2" r="1.4" fill="#d8ecff" opacity="0.9" />
          </g>

          {/* Right blinking eye */}
          <g className="cat-logo-eye">
            <ellipse cx="64" cy="51.5" rx="8.2" ry="8.8" fill="url(#catEyeGrad)" />
            <ellipse cx="64" cy="52" rx="4.4" ry="5.1" fill="#0b1220" />
            <circle cx="61" cy="47.5" r="2.8" fill="#ffffff" className="cat-logo-sparkle" />
            <circle cx="67.2" cy="55.2" r="1.4" fill="#d8ecff" opacity="0.9" />
          </g>

          {/* Cute pink heart-triangle nose */}
          <path
            d="M46.5 58.2 Q50 56.2 53.5 58.2 Q52.4 61.8 50 62.5 Q47.6 61.8 46.5 58.2 Z"
            fill="#ef8fa4"
            stroke="#8a4b5c"
            strokeWidth="1.2"
          />

          {/* Sweet kitty smile */}
          <path
            d="M50 62.5 C50 66 45 67.5 42.5 64.8 M50 62.5 C50 66 55 67.5 57.5 64.8"
            fill="none"
            stroke="#6e4730"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Whiskers left */}
          <g className="cat-logo-whiskers-left">
            <path
              d="M27 57.5 L12 54.5 M27 61 L11.5 61.5 M27 64.5 L13.5 67.5"
              stroke="#7c5636"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.72"
            />
          </g>

          {/* Whiskers right */}
          <g className="cat-logo-whiskers-right">
            <path
              d="M73 57.5 L88 54.5 M73 61 L88.5 61.5 M73 64.5 L86.5 67.5"
              stroke="#7c5636"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.72"
            />
          </g>

          {/* Tiny cute pink bow & golden bell */}
          <path
            d="M50 81 L38 76 Q36 82 39 87 Z M50 81 L62 76 Q64 82 61 87 Z"
            fill="#f7a8be"
            stroke="#9a5068"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle
            cx="50"
            cy="83.5"
            r="4"
            fill="#f6c453"
            stroke="#8a5e18"
            strokeWidth="1.4"
          />
          <circle cx="50" cy="84.3" r="1" fill="#8a5e18" />
        </g>
      </svg>
    </div>
  );
}
