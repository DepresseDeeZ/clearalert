import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion, useSpring } from 'framer-motion';
import { severityColorOklab } from '../../lib/colorTheme';

interface DampedRadialDialProps {
  value: number; // 0..100
  onChange: (next: number) => void;
  label?: string;
}

const TOTAL_TICKS = 85;
const SIZE = 144;
const CENTER = SIZE / 2;

function pointerAngleDeg(clientX: number, clientY: number, el: SVGSVGElement): number {
  const rect = el.getBoundingClientRect();
  const dx = clientX - (rect.left + rect.width / 2);
  const dy = clientY - (rect.top + rect.height / 2);
  return (Math.atan2(dy, dx) * 180) / Math.PI + 90; // 0 at top
}

/**
 * Custom 85-tick damped radial dial replacing unmaintained input-knob 0.0.11.
 * Pointer capture prevents glitches; zero-crossing drag clamps cleanly.
 */
export const DampedRadialDial: React.FC<DampedRadialDialProps> = ({
  value,
  onChange,
  label = 'Alert posture',
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);
  const reduceMotion = useReducedMotion();
  const springVal = useSpring(value, { stiffness: 180, damping: 24, mass: 0.7 });
  const [renderedVal, setRenderedVal] = useState(value);

  useEffect(() => {
    if (reduceMotion) {
      springVal.jump(value);
      setRenderedVal(value);
      return;
    }
    springVal.set(value);
  }, [value, springVal, reduceMotion]);

  useEffect(() => {
    const unsub = springVal.on('change', (v) => setRenderedVal(v));
    return unsub;
  }, [springVal]);

  const updateFromEvent = useCallback(
    (clientX: number, clientY: number) => {
      if (!svgRef.current) return;
      const rawDeg = pointerAngleDeg(clientX, clientY, svgRef.current);
      // Map -135..+135 deg around top into 0..100 smoothly without wrap jump
      const normalized = ((rawDeg + 180) % 360 + 360) % 360 - 180;
      const clampedDeg = Math.max(-135, Math.min(135, normalized));
      const pct = Math.round(((clampedDeg + 135) / 270) * 100);
      onChange(pct);
    },
    [onChange]
  );

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromEvent(e.clientX, e.clientY);
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current) return;
    updateFromEvent(e.clientX, e.clientY);
  };

  const onPointerUp = () => {
    draggingRef.current = false;
  };

  const onKeyDown = (e: React.KeyboardEvent<SVGSVGElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onChange(Math.min(100, value + 5));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onChange(Math.max(0, value - 5));
    }
  };

  const activeColor = severityColorOklab(renderedVal / 100);
  const activeTickIdx = (renderedVal / 100) * (TOTAL_TICKS - 1);
  const indicatorRad = (((-135 + (renderedVal / 100) * 270) - 90) * Math.PI) / 180;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        ref={svgRef}
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
        className="touch-none cursor-grab active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] rounded-full"
      >
        <circle
          cx={CENTER}
          cy={CENTER}
          r={48}
          fill="var(--bg-surface-2)"
          stroke="var(--border-subtle)"
          strokeWidth={1}
        />

        {/* 85 radial ticks stretching near pointer */}
        {Array.from({ length: TOTAL_TICKS }).map((_, i) => {
          const deg = -135 + (i / (TOTAL_TICKS - 1)) * 270;
          const rad = ((deg - 90) * Math.PI) / 180;
          const dist = Math.abs(i - activeTickIdx);
          const stretch = Math.max(0, 1 - dist / 6) * 5;
          const isLit = i <= activeTickIdx;
          const rInner = 54;
          const rOuter = 61 + stretch;
          return (
            <line
              key={i}
              x1={CENTER + Math.cos(rad) * rInner}
              y1={CENTER + Math.sin(rad) * rInner}
              x2={CENTER + Math.cos(rad) * rOuter}
              y2={CENTER + Math.sin(rad) * rOuter}
              stroke={isLit ? activeColor : 'var(--ink-muted)'}
              strokeOpacity={isLit ? 0.92 : 0.35}
              strokeWidth={dist < 1.5 ? 2.2 : 1.15}
              strokeLinecap="round"
            />
          );
        })}

        {/* Inner brushed dot indicator */}
        <circle
          cx={CENTER + Math.cos(indicatorRad) * 34}
          cy={CENTER + Math.sin(indicatorRad) * 34}
          r={3.5}
          fill={activeColor}
        />

        <text
          x={CENTER}
          y={CENTER + 4}
          textAnchor="middle"
          fill="var(--ink-primary)"
          fontSize="20"
          fontWeight="600"
          className="font-mono-data"
        >
          {Math.round(renderedVal)}
        </text>
        <text
          x={CENTER}
          y={CENTER + 20}
          textAnchor="middle"
          fill="var(--ink-muted)"
          fontSize="9.5"
          letterSpacing="0.08em"
        >
          INDEX
        </text>
      </svg>
      <span className="font-mono-data text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
        {label}
      </span>
    </div>
  );
};
