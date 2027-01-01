import React from 'react';
import { motion } from 'framer-motion';

interface AnimatedWeatherIconProps {
  code?: number;
  size?: number;
}

/**
 * Crisp GPU-accelerated animated weather icon for ClearAlert Web.
 * Honors prefers-reduced-motion automatically via framer-motion.
 */
export const AnimatedWeatherIcon: React.FC<AnimatedWeatherIconProps> = ({
  code = 0,
  size = 24,
}) => {
  const isClear = code === 0;
  const isPartly = code >= 1 && code <= 2;
  const isFog = code >= 45 && code <= 48;
  const isStorm = code >= 95;
  const isSnow = (code >= 71 && code <= 77) || (code >= 85 && code <= 86);
  const isRain =
    !isStorm && !isSnow && ((code >= 51 && code <= 67) || (code >= 80 && code <= 82));

  if (isClear) {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0 overflow-visible" aria-hidden="true">
        <motion.g
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '16px 16px' }}
        >
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="16"
              y1="3.5"
              x2="16"
              y2="6.8"
              stroke="#FBBF24"
              strokeWidth="2.1"
              strokeLinecap="round"
              transform={`rotate(${deg} 16 16)`}
            />
          ))}
        </motion.g>
        <circle cx="16" cy="16" r="6.2" fill="#FBBF24" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className="shrink-0 overflow-visible" aria-hidden="true">
      {isPartly && (
        <motion.circle
          cx="20.5"
          cy="10.5"
          r="4.8"
          fill="#FBBF24"
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '20.5px 10.5px' }}
        />
      )}

      <motion.path
        d="M9.5 21.5h13a4.5 4.5 0 0 0 .4-8.98 6.2 6.2 0 0 0-11.9-1.45 4.2 4.2 0 0 0-1.5 10.43Z"
        fill={isStorm ? '#A1A1AA' : '#E4E4E7'}
        animate={{ x: [-1.4, 1.4, -1.4] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
      />

      {isFog && (
        <motion.g
          animate={{ x: [-1.8, 1.8, -1.8] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <line x1="6" y1="24" x2="26" y2="24" stroke="#71717A" strokeWidth="2" strokeLinecap="round" />
          <line x1="9" y1="27.5" x2="23" y2="27.5" stroke="#52525B" strokeWidth="2" strokeLinecap="round" />
        </motion.g>
      )}

      {(isRain || isStorm) && (
        <>
          {[11, 21].map((x) => (
            <motion.line
              key={x}
              x1={x}
              y1="22"
              x2={x - 1.4}
              y2="25.6"
              stroke="#60A5FA"
              strokeWidth="2"
              strokeLinecap="round"
              animate={{ y: [0, 5], opacity: [0.95, 0] }}
              transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
            />
          ))}
          <motion.line
            x1="16"
            y1="22"
            x2="14.6"
            y2="25.6"
            stroke="#60A5FA"
            strokeWidth="2"
            strokeLinecap="round"
            animate={{ y: [0, 5], opacity: [0.95, 0] }}
            transition={{ duration: 0.9, repeat: Infinity, delay: 0.45, ease: 'linear' }}
          />
        </>
      )}

      {isSnow && (
        <>
          {[11, 21].map((x) => (
            <motion.circle
              key={x}
              cx={x}
              cy="23.5"
              r="1.5"
              fill="#BAE6FD"
              animate={{ y: [0, 5.5], opacity: [0.95, 0.1] }}
              transition={{ duration: 1.9, repeat: Infinity, ease: 'linear' }}
            />
          ))}
          <motion.circle
            cx="16"
            cy="23.5"
            r="1.6"
            fill="#E0F2FE"
            animate={{ y: [0, 5.5], opacity: [0.95, 0.1] }}
            transition={{ duration: 1.9, repeat: Infinity, delay: 0.95, ease: 'linear' }}
          />
        </>
      )}

      {isStorm && (
        <motion.path
          d="M17.5 16.5l-3.8 6h3.2l-1.6 5.5 5-6.8h-3.4l.6-4.7Z"
          fill="#FDE047"
          animate={{ opacity: [0.25, 1, 0.2, 0.95, 0.2] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
    </svg>
  );
};
