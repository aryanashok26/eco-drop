import { motion, useReducedMotion } from 'framer-motion';
import type { EWasteCategory } from '../types/booking';

export function HeroEcoIllustration() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative mx-auto w-full max-w-[540px] select-none">
      {/* Soft organic background blobs */}
      <div
        aria-hidden="true"
        className="absolute -top-6 -right-4 h-72 w-72 rounded-full bg-[#B5E48C]/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-8 -left-6 h-64 w-64 rounded-full bg-[#32A86B]/20 blur-3xl"
      />

      <div className="relative overflow-hidden rounded-[2rem] border border-[#123D2A]/10 bg-gradient-to-br from-white via-[#F8FBF7] to-[#E5F4E8] p-5 shadow-xl shadow-[#123D2A]/10 sm:p-7">
        {/* Subtle environmental dot grid */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        >
          <defs>
            <pattern id="heroDots" x="0" y="0" width="22" height="22" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.1" fill="#208B52" fillOpacity="0.22" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#heroDots)" />
        </svg>

        {/* Main SVG Composition */}
        <svg
          viewBox="0 0 480 400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative z-10 h-auto w-full"
          role="img"
          aria-label="Illustration of electronics such as a laptop, smartphone, and headphones surrounded by green leaves and the ECO DROP recycling droplet"
        >
          <defs>
            <linearGradient id="heroBlob" x1="60" y1="40" x2="420" y2="360" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E5F4E8" />
              <stop offset="100%" stopColor="#B5E48C" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="heroDroplet" x1="210" y1="30" x2="275" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#32A86B" />
              <stop offset="100%" stopColor="#123D2A" />
            </linearGradient>
            <linearGradient id="screenGrad" x1="120" y1="145" x2="310" y2="255" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#123D2A" />
              <stop offset="100%" stopColor="#208B52" />
            </linearGradient>
          </defs>

          {/* Organic Backdrop Shape */}
          <path
            d="M84 195C66 130 112 68 188 58C262 48 370 76 402 152C434 228 394 316 308 338C222 360 102 260 84 195Z"
            fill="url(#heroBlob)"
          />

          {/* Growing vines & leaves around devices */}
          <path
            d="M115 280C92 225 104 168 136 130"
            stroke="#208B52"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="1 0"
          />
          <path
            d="M366 286C392 242 396 184 366 134"
            stroke="#32A86B"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Left Botanical Leaves */}
          <path
            d="M104 205C72 198 54 170 62 142C88 148 108 175 104 205Z"
            fill="#32A86B"
          />
          <path
            d="M122 158C95 142 88 112 104 88C128 102 138 130 122 158Z"
            fill="#B5E48C"
          />
          <path
            d="M104 248C78 248 58 232 54 208C78 206 98 222 104 248Z"
            fill="#208B52"
          />

          {/* Right Botanical Leaves */}
          <path
            d="M376 202C408 192 424 162 414 134C388 142 370 170 376 202Z"
            fill="#208B52"
          />
          <path
            d="M358 150C386 136 396 106 382 82C356 96 346 124 358 150Z"
            fill="#B5E48C"
          />

          {/* Central Laptop */}
          <g>
            {/* Laptop Lid */}
            <rect
              x="126"
              y="142"
              width="200"
              height="128"
              rx="14"
              fill="#17251D"
              stroke="#123D2A"
              strokeWidth="3"
            />
            {/* Laptop Screen */}
            <rect x="136" y="152" width="180" height="106" rx="8" fill="url(#screenGrad)" />
            {/* Screen UI details */}
            <rect x="152" y="168" width="76" height="10" rx="5" fill="#B5E48C" fillOpacity="0.9" />
            <rect x="152" y="186" width="112" height="7" rx="3.5" fill="#E5F4E8" fillOpacity="0.55" />
            <rect x="152" y="200" width="90" height="7" rx="3.5" fill="#E5F4E8" fillOpacity="0.4" />
            {/* Leaf sprouting on screen */}
            <circle cx="276" cy="212" r="24" fill="#E5F4E8" fillOpacity="0.16" />
            <path
              d="M286 196C272 197 262 208 262 221C262 223 262.5 225 263.2 227C276 225 286 214 286 201C286 199 286 197.5 286 196Z"
              fill="#B5E48C"
            />
            {/* Laptop Base */}
            <path
              d="M102 272H350C354 272 356 277 352 281C346 286 338 288 330 288H122C114 288 106 286 100 281C96 277 98 272 102 272Z"
              fill="#FFFFFF"
              stroke="#123D2A"
              strokeOpacity="0.2"
              strokeWidth="2"
            />
            <rect x="202" y="275" width="48" height="4" rx="2" fill="#208B52" fillOpacity="0.35" />
          </g>

          {/* Floating Mobile Phone (Right Foreground) */}
          <g className={prefersReducedMotion ? '' : 'animate-gentle-float'}>
            <rect
              x="312"
              y="188"
              width="72"
              height="126"
              rx="16"
              fill="#FFFFFF"
              stroke="#123D2A"
              strokeWidth="3"
            />
            <rect x="320" y="200" width="56" height="96" rx="10" fill="#E5F4E8" />
            <rect x="337" y="192" width="22" height="4" rx="2" fill="#123D2A" fillOpacity="0.3" />
            {/* Check badge on phone */}
            <circle cx="348" cy="242" r="16" fill="#208B52" />
            <path
              d="M341 242L346 247L356 237"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="330" y="268" width="36" height="6" rx="3" fill="#123D2A" fillOpacity="0.2" />
          </g>

          {/* Floating Headphones (Left Foreground) */}
          <g className={prefersReducedMotion ? '' : 'animate-gentle-float-reverse'}>
            <path
              d="M78 272V250C78 228 96 210 118 210C140 210 158 228 158 250V272"
              stroke="#123D2A"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <rect x="68" y="262" width="18" height="32" rx="9" fill="#208B52" />
            <rect x="150" y="262" width="18" height="32" rx="9" fill="#208B52" />
            <circle cx="77" cy="278" r="4" fill="#B5E48C" />
            <circle cx="159" cy="278" r="4" fill="#B5E48C" />
          </g>

          {/* Top Eco-Droplet Recycling Emblem */}
          <g className={prefersReducedMotion ? '' : 'animate-gentle-float'}>
            <circle cx="240" cy="76" r="42" fill="#FFFFFF" stroke="#208B52" strokeOpacity="0.2" strokeWidth="2" />
            <path
              d="M240 44C240 44 218 68.5 218 82.5C218 94.4 227.8 102 240 102C252.2 102 262 94.4 262 82.5C262 68.5 240 44 240 44Z"
              fill="url(#heroDroplet)"
            />
            <path
              d="M248.5 70C240.5 70.4 234 76.2 233.8 84C233.7 85.4 234 86.8 234.5 88C242 87.2 248.5 81 248.9 73.2C249 72 248.8 71 248.5 70Z"
              fill="#B5E48C"
            />
          </g>

          {/* Ground shadow pill */}
          <ellipse cx="235" cy="342" rx="145" ry="12" fill="#123D2A" fillOpacity="0.08" />
        </svg>

        {/* Bottom status pill inside hero card */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.45 }}
          className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#208B52]/15 bg-white/90 px-4 py-3 backdrop-blur-sm"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-2.5 w-2.5 rounded-full bg-[#32A86B] ring-4 ring-[#E5F4E8]" />
            <span className="text-xs font-semibold text-[#123D2A]">
              Authorised Recycling Network
            </span>
          </div>
          <span className="rounded-full bg-[#E5F4E8] px-2.5 py-0.5 text-[11px] font-semibold text-[#208B52]">
            Doorstep Pickup Ready
          </span>
        </motion.div>
      </div>
    </div>
  );
}

export function CategoryIllustration({ category }: { category: EWasteCategory }) {
  switch (category) {
    case 'Laptops & Computers':
      return (
        <svg viewBox="0 0 180 120" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="180" height="120" rx="16" fill="#E5F4E8" />
          <circle cx="145" cy="28" r="24" fill="#B5E48C" fillOpacity="0.45" />
          <rect x="44" y="26" width="92" height="58" rx="8" fill="#123D2A" />
          <rect x="50" y="32" width="80" height="46" rx="4" fill="#208B52" />
          <path d="M98 46C90 46 84 52 84 60C92 60 98 54 98 46Z" fill="#B5E48C" />
          <path d="M32 88H148L141 96H39L32 88Z" fill="#FFFFFF" stroke="#123D2A" strokeOpacity="0.2" strokeWidth="1.5" />
        </svg>
      );
    case 'Mobile Phones':
      return (
        <svg viewBox="0 0 180 120" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="180" height="120" rx="16" fill="#E5F4E8" />
          <circle cx="42" cy="86" r="26" fill="#B5E48C" fillOpacity="0.45" />
          <rect x="66" y="16" width="48" height="88" rx="11" fill="#123D2A" />
          <rect x="72" y="24" width="36" height="68" rx="6" fill="#FFFFFF" />
          <circle cx="90" cy="54" r="12" fill="#E5F4E8" />
          <path d="M95 48C89 48 85 53 85 59C91 59 95 54 95 48Z" fill="#208B52" />
          <rect x="82" y="19" width="16" height="2.5" rx="1.25" fill="#B5E48C" />
        </svg>
      );
    case 'Printers':
      return (
        <svg viewBox="0 0 180 120" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="180" height="120" rx="16" fill="#E5F4E8" />
          <circle cx="136" cy="86" r="24" fill="#B5E48C" fillOpacity="0.45" />
          <rect x="58" y="22" width="64" height="22" rx="4" fill="#FFFFFF" stroke="#123D2A" strokeOpacity="0.2" strokeWidth="2" />
          <rect x="40" y="40" width="100" height="42" rx="10" fill="#123D2A" />
          <rect x="56" y="66" width="68" height="32" rx="4" fill="#FFFFFF" stroke="#208B52" strokeWidth="2" />
          <circle cx="122" cy="52" r="4" fill="#B5E48C" />
          <line x1="68" y1="78" x2="108" y2="78" stroke="#208B52" strokeOpacity="0.4" strokeWidth="3" strokeLinecap="round" />
          <line x1="68" y1="86" x2="96" y2="86" stroke="#208B52" strokeOpacity="0.3" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'Batteries':
      return (
        <svg viewBox="0 0 180 120" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="180" height="120" rx="16" fill="#E5F4E8" />
          <circle cx="38" cy="30" r="22" fill="#B5E48C" fillOpacity="0.45" />
          <rect x="48" y="34" width="80" height="52" rx="10" fill="#123D2A" />
          <rect x="128" y="48" width="10" height="24" rx="3" fill="#208B52" />
          <rect x="56" y="42" width="18" height="36" rx="4" fill="#32A86B" />
          <rect x="78" y="42" width="18" height="36" rx="4" fill="#B5E48C" />
          <path d="M108 46L102 60H110L104 74L118 57H109L114 46H108Z" fill="#FFFFFF" />
        </svg>
      );
    case 'Cables & Chargers':
      return (
        <svg viewBox="0 0 180 120" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="180" height="120" rx="16" fill="#E5F4E8" />
          <circle cx="138" cy="32" r="22" fill="#B5E48C" fillOpacity="0.45" />
          <path
            d="M42 86C42 54 78 88 94 58C108 32 132 54 132 76"
            stroke="#208B52"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <rect x="34" y="80" width="16" height="20" rx="4" fill="#123D2A" />
          <rect x="122" y="72" width="20" height="24" rx="5" fill="#123D2A" />
          <rect x="127" y="96" width="3" height="8" rx="1.5" fill="#32A86B" />
          <rect x="134" y="96" width="3" height="8" rx="1.5" fill="#32A86B" />
        </svg>
      );
    case 'Monitors & Electronics':
      return (
        <svg viewBox="0 0 180 120" fill="none" className="h-full w-full" aria-hidden="true">
          <rect width="180" height="120" rx="16" fill="#E5F4E8" />
          <circle cx="44" cy="86" r="24" fill="#B5E48C" fillOpacity="0.45" />
          <rect x="38" y="20" width="104" height="64" rx="10" fill="#123D2A" />
          <rect x="45" y="27" width="90" height="50" rx="6" fill="#208B52" />
          <rect x="82" y="84" width="16" height="12" fill="#123D2A" />
          <rect x="64" y="95" width="52" height="6" rx="3" fill="#123D2A" />
          <circle cx="90" cy="52" r="14" fill="#E5F4E8" fillOpacity="0.2" />
          <path d="M97 44C89 44 83 50 83 58C91 58 97 52 97 44Z" fill="#B5E48C" />
        </svg>
      );
  }
}
