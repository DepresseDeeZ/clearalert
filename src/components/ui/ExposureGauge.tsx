import React from 'react';
import { motion } from 'framer-motion';

interface ExposureGaugeProps {
  value: number;
  level: string;
}

export const ExposureGauge: React.FC<ExposureGaugeProps> = ({ value, level }) => {
  const size = 96;
  const stroke = 8;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value / 100));
  const color = level === 'elevated' ? '#EF4444' : level === 'moderate' ? '#F59E0B' : '#10B981';

  return (
    <div className="relative flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ * (1 - pct) }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-mono-data text-[22px] font-semibold leading-none text-white">{value}</span>
        <span className="mt-1 font-mono-data text-[10px] uppercase tracking-wider" style={{ color }}>
          {level}
        </span>
      </div>
    </div>
  );
};
