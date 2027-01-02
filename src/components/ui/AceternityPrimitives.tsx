import React from 'react';

/**
 * Pure CSS Spotlight beam (zero heavy SVG feGaussianBlur filter: eliminates
 * flickering and GPU stutter on mobile and mid-range laptops).
 */
export const Spotlight: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none fixed inset-x-0 top-0 z-0 h-[520px] ${className}`}
    style={{
      background:
        'radial-gradient(ellipse 68% 55% at 50% -12%, rgba(255, 255, 255, 0.11), rgba(255, 255, 255, 0.03) 42%, transparent 72%)',
    }}
  />
);

/**
 * Dark zinc bento panel using pure CSS hover border transition (zero per-pixel
 * mouseMove React re-renders, eliminating flicker and glitching).
 */
export const SpotlightCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}> = ({ children, className = '', onClick }) => (
  <div
    onClick={onClick}
    className={`relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111113] transition-colors duration-150 hover:border-white/[0.16] ${
      onClick ? 'cursor-pointer' : ''
    } ${className}`}
  >
    {children}
  </div>
);

/**
 * Stable segmented tab bar without layoutId measurement glitches inside
 * scrollable mobile headers.
 */
export function MovingTabs<T extends string>({
  items,
  activeId,
  onChange,
  className = '',
}: {
  items: { id: T; label: string; icon?: React.ReactNode }[];
  activeId: T;
  onChange: (id: T) => void;
  layoutId?: string;
  className?: string;
}) {
  return (
    <div
      className={`inline-flex w-max min-w-fit items-center gap-1 rounded-xl border border-white/[0.08] bg-[#111113] p-1 ${className}`}
    >
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={`inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[12.5px] sm:px-3.5 sm:text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              active
                ? 'bg-zinc-100 text-zinc-950'
                : 'text-zinc-400 hover:bg-zinc-900/80 hover:text-zinc-100'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
