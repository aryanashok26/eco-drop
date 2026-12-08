import type { CSSProperties } from 'react';
import { useReducedMotion } from 'framer-motion';

interface LeafSpec {
  id: number;
  left: string;
  size: number;
  opacity: number;
  duration: string;
  delay: string;
  sway: string;
  rotMid: string;
  rotEnd: string;
  color: string;
  variant: 0 | 1 | 2;
}

const LEAVES: LeafSpec[] = [
  { id: 1, left: '6%', size: 18, opacity: 0.28, duration: '19s', delay: '0s', sway: '34px', rotMid: '125deg', rotEnd: '280deg', color: '#32A86B', variant: 0 },
  { id: 2, left: '14%', size: 13, opacity: 0.22, duration: '24s', delay: '-6s', sway: '-28px', rotMid: '-140deg', rotEnd: '-290deg', color: '#208B52', variant: 1 },
  { id: 3, left: '24%', size: 22, opacity: 0.2, duration: '22s', delay: '-11s', sway: '42px', rotMid: '160deg', rotEnd: '330deg', color: '#B5E48C', variant: 2 },
  { id: 4, left: '37%', size: 15, opacity: 0.24, duration: '26s', delay: '-4s', sway: '-32px', rotMid: '115deg', rotEnd: '250deg', color: '#32A86B', variant: 0 },
  { id: 5, left: '49%', size: 19, opacity: 0.18, duration: '21s', delay: '-14s', sway: '26px', rotMid: '-120deg', rotEnd: '-260deg', color: '#208B52', variant: 1 },
  { id: 6, left: '62%', size: 14, opacity: 0.26, duration: '25s', delay: '-8s', sway: '-38px', rotMid: '145deg', rotEnd: '310deg', color: '#32A86B', variant: 2 },
  { id: 7, left: '74%', size: 21, opacity: 0.2, duration: '20s', delay: '-2s', sway: '30px', rotMid: '-150deg', rotEnd: '-310deg', color: '#B5E48C', variant: 0 },
  { id: 8, left: '84%', size: 16, opacity: 0.25, duration: '23s', delay: '-16s', sway: '-24px', rotMid: '135deg', rotEnd: '275deg', color: '#208B52', variant: 1 },
  { id: 9, left: '92%', size: 18, opacity: 0.22, duration: '18s', delay: '-9s', sway: '-36px', rotMid: '155deg', rotEnd: '320deg', color: '#32A86B', variant: 2 },
  { id: 10, left: '55%', size: 12, opacity: 0.24, duration: '27s', delay: '-19s', sway: '24px', rotMid: '110deg', rotEnd: '240deg', color: '#B5E48C', variant: 0 },
];

function LeafGraphic({ color, variant }: { color: string; variant: 0 | 1 | 2 }) {
  if (variant === 1) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="h-full w-full">
        <path
          d="M19.5 4.5C12.2 4.9 6.2 10.3 5.8 17.5C5.7 18.4 5.9 19.3 6.2 20.1C13.3 19.4 19.3 13.7 19.8 6.4C19.9 5.7 19.8 5.1 19.5 4.5Z"
          fill={color}
        />
        <path
          d="M4.5 21C7.6 16.4 11.4 12.6 16 9.8"
          stroke="#123D2A"
          strokeOpacity="0.4"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (variant === 2) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className="h-full w-full">
        <path
          d="M12 3C7.5 7.2 6.5 13.8 10.5 18.8C11.1 19.5 11.8 20.1 12.6 20.5C16.5 16.3 17.3 9.7 13.4 4.7C13 4.1 12.5 3.5 12 3Z"
          fill={color}
        />
        <path
          d="M12 21V7.5"
          stroke="#123D2A"
          strokeOpacity="0.35"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-full w-full">
      <path
        d="M20 4C13.5 4 7.8 8.3 6.4 14.6C6 16.3 6 18 6.4 19.6C12.7 18.6 18.2 13.4 19.6 6.9C19.8 5.9 20 4.9 20 4Z"
        fill={color}
      />
      <path
        d="M5 20.5C8.5 16.2 12.5 12.3 17.2 9.4"
        stroke="#123D2A"
        strokeOpacity="0.35"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function FloatingLeaves() {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {LEAVES.map((leaf) => {
        const style = {
          left: leaf.left,
          width: `${leaf.size}px`,
          height: `${leaf.size}px`,
          '--leaf-opacity': String(leaf.opacity),
          '--leaf-duration': leaf.duration,
          '--leaf-delay': leaf.delay,
          '--leaf-sway': leaf.sway,
          '--leaf-rot-mid': leaf.rotMid,
          '--leaf-rot-end': leaf.rotEnd,
        } as CSSProperties;

        return (
          <div
            key={leaf.id}
            style={style}
            className="animate-leaf-fall absolute -top-10"
          >
            <LeafGraphic color={leaf.color} variant={leaf.variant} />
          </div>
        );
      })}
    </div>
  );
}
