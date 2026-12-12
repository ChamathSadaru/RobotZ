import React, { useEffect, useId, useState } from 'react';
import { motion } from 'framer-motion';
import type { RoboAvatarState } from './types';

export interface RoboAvatarProps {
  /** Current animation state of the robot */
  state?: RoboAvatarState;
  /** Theme accent color for eyes, antenna glow, and core */
  themeColor?: string;
  /** Size in pixels (default: 88) */
  size?: number;
  /** Direction the robot's pointing hand leans toward */
  pointingDirection?: 'left' | 'right' | 'center';
}

export const RoboAvatar: React.FC<RoboAvatarProps> = ({
  state = 'idle',
  themeColor = '#06b6d4',
  size = 88,
  pointingDirection = 'center',
}) => {
  const uid = useId().replace(/:/g, '');
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setIsBlinking(true);
      window.setTimeout(() => setIsBlinking(false), 150);
    }, 3400);

    return () => window.clearInterval(interval);
  }, []);

  const isSpeaking = state === 'speaking';
  const isMoving = state === 'moving';

  const bodyAnimate = isMoving
    ? { y: [0, -8, 0], rotate: pointingDirection === 'left' ? -5 : pointingDirection === 'right' ? 5 : 0 }
    : { y: [0, -5, 0], rotate: 0 };

  const bodyTransition = isMoving
    ? { duration: 0.45, ease: 'easeInOut' as const }
    : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' as const };

  return (
    <motion.div
      className="robo-guide-avatar-wrap"
      style={{ width: size, height: size }}
      animate={bodyAnimate}
      transition={bodyTransition}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 120 120"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="robo-guide-avatar-svg"
      >
        <defs>
          <radialGradient id={`glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={themeColor} stopOpacity="0.65" />
            <stop offset="100%" stopColor={themeColor} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`shell-${uid}`} x1="20" y1="15" x2="100" y2="105" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="65%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          <linearGradient id={`visor-${uid}`} x1="30" y1="36" x2="90" y2="72" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>

        {/* Bottom thruster glow */}
        <motion.ellipse
          cx="60"
          cy="110"
          rx="22"
          ry="7"
          fill={`url(#glow-${uid})`}
          animate={{ opacity: [0.55, 0.95, 0.55], scaleX: [0.92, 1.08, 0.92] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Antenna */}
        <path d="M60 22 C60 15, 64 11, 67 8" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="67" cy="8" r="6" fill={`url(#glow-${uid})`} />
        <motion.circle
          cx="67"
          cy="8"
          r="3.2"
          fill={themeColor}
          animate={{ scale: isSpeaking ? [1, 1.35, 1] : [1, 1.15, 1] }}
          transition={{ duration: isSpeaking ? 0.45 : 1.6, repeat: Infinity }}
        />

        {/* Left & Right Ear Accents */}
        <rect x="20" y="43" width="8" height="20" rx="4" fill={themeColor} />
        <rect x="92" y="43" width="8" height="20" rx="4" fill={themeColor} />

        {/* Head Shell */}
        <rect x="25" y="24" width="70" height="52" rx="24" fill={`url(#shell-${uid})`} stroke="#cbd5e1" strokeWidth="1.5" />
        {/* Head Top Accent */}
        <path d="M47 24 H73 C71 29, 49 29, 47 24 Z" fill={themeColor} opacity="0.9" />

        {/* Dark Glossy Visor */}
        <rect x="31" y="34" width="58" height="34" rx="15" fill={`url(#visor-${uid})`} />
        {/* Subtle Visor Reflection */}
        <path d="M38 38 H66 C56 42, 45 43, 36 47 C36 42, 36 39, 38 38 Z" fill="#ffffff" opacity="0.12" />

        {/* Eyes */}
        <motion.g
          animate={{ scaleY: isBlinking ? 0.12 : 1 }}
          transition={{ duration: 0.08 }}
          style={{ transformOrigin: '60px 47px' }}
        >
          <path
            d="M41 48 C43 43, 50 43, 52 48"
            stroke={themeColor}
            strokeWidth="3.8"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M68 48 C70 43, 77 43, 79 48"
            stroke={themeColor}
            strokeWidth="3.8"
            strokeLinecap="round"
            fill="none"
          />
        </motion.g>

        {/* Mouth / Speaking Wave */}
        {isSpeaking ? (
          <g>
            {[0, 1, 2, 3, 4].map((bar) => (
              <motion.rect
                key={bar}
                x={50 + bar * 4.5}
                y="56"
                width="2.6"
                rx="1.3"
                fill={themeColor}
                animate={{
                  height: [3, bar % 2 === 0 ? 9 : 6, 3],
                  y: [58, bar % 2 === 0 ? 55 : 56.5, 58],
                }}
                transition={{
                  duration: 0.38,
                  repeat: Infinity,
                  delay: bar * 0.07,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </g>
        ) : (
          <path
            d="M52 56 Q60 63 68 56"
            stroke={themeColor}
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        )}

        {/* Waving / Pointing Left Arm */}
        <motion.g
          animate={
            isMoving || isSpeaking
              ? { rotate: [0, -16, 4, -12, 0] }
              : { rotate: [0, -6, 0] }
          }
          transition={{
            duration: isMoving || isSpeaking ? 0.9 : 2.6,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{ transformOrigin: '36px 82px' }}
        >
          <path d="M35 81 C24 81, 18 73, 15 65" stroke="#cbd5e1" strokeWidth="7" strokeLinecap="round" />
          <circle cx="15" cy="64" r="5" fill={themeColor} />
        </motion.g>

        {/* Right Arm */}
        <path d="M85 81 C93 84, 96 91, 95 97" stroke="#cbd5e1" strokeWidth="7" strokeLinecap="round" />
        <circle cx="95" cy="98" r="4.5" fill="#94a3b8" />

        {/* Torso */}
        <rect x="38" y="77" width="44" height="25" rx="12" fill={`url(#shell-${uid})`} stroke="#cbd5e1" strokeWidth="1.5" />
        {/* Bottom Hover Ring */}
        <path d="M44 100 H76 C73 105, 47 105, 44 100 Z" fill={themeColor} />
        {/* Chest Core Badge */}
        <circle cx="69" cy="87" r="4.5" fill="#0f172a" stroke={themeColor} strokeWidth="1.8" />
        <circle cx="69" cy="87" r="1.8" fill={themeColor} />
      </svg>
    </motion.div>
  );
};
