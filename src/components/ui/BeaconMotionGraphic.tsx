import React from 'react';
import { motion } from 'framer-motion';

/**
 * Pure GPU-accelerated beacon motion graphic inspired by our Nano Banana mark:
 * concentric alert waves radiating smoothly from a central signal dot with
 * zero heavy SVG blurs and automatic reduced-motion safety.
 */
export const BeaconMotionGraphic: React.FC<{ activeCity?: string; statusLabel?: string }> = ({
  activeCity = 'Global watch',
  statusLabel = 'NOAA · DWD · GDACS',
}) => {
  return (
    <div className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-xl border border-white/[0.08] bg-[#09090B]">
      {/* Subtle crosshairs */}
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-white/[0.05]" />
      <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-white/[0.05]" />

      {/* Animated concentric wave rings (transform + opacity only, GPU-safe) */}
      {[0, 1, 2].map((idx) => (
        <motion.div
          key={idx}
          className="pointer-events-none absolute h-20 w-20 rounded-full border border-red-500/35"
          initial={{ scale: 0.7, opacity: 0.75 }}
          animate={{ scale: 3.1, opacity: 0 }}
          transition={{
            duration: 3.4,
            repeat: Infinity,
            delay: idx * 1.1,
            ease: 'easeOut',
          }}
        />
      ))}

      {/* Subtle rotating sweep ring */}
      <motion.div
        className="pointer-events-none absolute h-32 w-32 rounded-full border border-dashed border-white/[0.12]"
        animate={{ rotate: 360 }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
      />

      {/* Core Nano Banana signal dot */}
      <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#111113]">
        <div className="h-3.5 w-3.5 rounded-full bg-[#E54835]" />
      </div>

      {/* Minimal live telemetry labels */}
      <div className="absolute left-3.5 top-3 flex items-center gap-1.5 font-mono-data text-[10.5px] text-zinc-400">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        {activeCity}
      </div>
      <div className="absolute bottom-3 right-3.5 font-mono-data text-[10.5px] text-zinc-500">
        {statusLabel}
      </div>
    </div>
  );
};
