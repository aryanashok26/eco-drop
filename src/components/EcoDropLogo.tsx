import { motion } from 'framer-motion';

interface EcoDropLogoProps {
  variant?: 'default' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export function EcoDropLogo({
  variant = 'default',
  size = 'md',
  showTagline = false,
}: EcoDropLogoProps) {
  const iconSizes = {
    sm: 'h-8 w-8',
    md: 'h-9 w-9',
    lg: 'h-11 w-11',
  }[size];

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg sm:text-xl',
    lg: 'text-2xl',
  }[size];

  const isLight = variant === 'light';

  return (
    <motion.div
      className="group inline-flex items-center gap-2.5 select-none"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      <div className="relative flex items-center justify-center">
        <div
          className={`absolute inset-0 rounded-full blur-md transition-opacity duration-300 group-hover:opacity-80 ${
            isLight ? 'bg-[#B5E48C]/35 opacity-45' : 'bg-[#32A86B]/25 opacity-0'
          }`}
        />
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`${iconSizes} relative transition-transform duration-300 group-hover:-translate-y-0.5`}
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={`dropletGrad-${variant}-${size}`}
              x1="14"
              y1="6"
              x2="50"
              y2="58"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={isLight ? '#B5E48C' : '#32A86B'} />
              <stop offset="55%" stopColor="#208B52" />
              <stop offset="100%" stopColor="#123D2A" />
            </linearGradient>
          </defs>
          {/* Minimal Water Droplet */}
          <path
            d="M32 5C32 5 12 27.2 12 40.4C12 51.3 20.95 58.5 32 58.5C43.05 58.5 52 51.3 52 40.4C52 27.2 32 5 32 5Z"
            fill={`url(#dropletGrad-${variant}-${size})`}
          />
          {/* Subtle inner highlight */}
          <path
            d="M22.5 34.5C20.5 38.5 20.5 43.2 22.8 47"
            stroke="#FFFFFF"
            strokeOpacity="0.24"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Leaf incorporated inside the droplet */}
          <path
            d="M39.8 28.4C32.4 28.8 26.4 34.3 26.2 41.5C26.1 42.9 26.4 44.2 26.8 45.4C33.7 44.6 39.7 38.8 40.1 31.4C40.2 30.3 40.1 29.3 39.8 28.4Z"
            fill={isLight ? '#FFFFFF' : '#E5F4E8'}
          />
          <path
            d="M25.6 46.8C28.4 41.7 32.8 37.3 37.5 34.4"
            stroke="#123D2A"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-tight ${textSizes} ${
            isLight ? 'text-white' : 'text-[#123D2A]'
          }`}
        >
          ECO <span className={isLight ? 'text-[#B5E48C]' : 'text-[#208B52]'}>DROP</span>
        </span>
        {showTagline && (
          <span
            className={`mt-1 text-[11px] font-medium tracking-wide ${
              isLight ? 'text-[#E5F4E8]/80' : 'text-[#17251D]/60'
            }`}
          >
            Drop E-Waste. Grow Tomorrow.
          </span>
        )}
      </div>
    </motion.div>
  );
}
